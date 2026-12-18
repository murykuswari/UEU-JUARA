"""ESA JUARA multi-account edition. Start with python server.py."""
from contextlib import contextmanager
from datetime import date
from pathlib import Path
import getpass, hashlib, hmac, json, os, re, secrets, sqlite3, time
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, HTMLResponse

ROOT = Path(__file__).resolve().parent
DATABASE = Path(os.getenv("ESA_DATABASE", ROOT / "esa.sqlite3"))
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
OFFICE = {"biro", "kabag", "adminkm"}
TEAM = {"pengurus", "pelatih", "gizi", "psikolog", "fisio"}
PUBLIC = {"uid","name","photo","role","ukm","cabor","posisi","nim","prodi","angkatan","prestasi","approved"}
AREAS = {"gizi":{"cek","atlet","komen"}, "psikolog":{"mental","psi","psirah"},
         "fisio":{"cedera","fis","cdpel"}, "pelatih":{"cdpel"}}
CLUBS = {"atletik":"Atletik","bultang":"Bulu Tangkis","futsal":"Futsal","silat":"Pencak Silat",
         "renang":"Renang","voli":"Bola Voli","basket":"Bola Basket","tkd":"Taekwondo"}

@contextmanager
def connection():
    db = sqlite3.connect(DATABASE,timeout=10)
    db.row_factory=sqlite3.Row
    try:
        with db:
            yield db
    finally:
        db.close()

def put(db,key,value):
    db.execute("INSERT OR REPLACE INTO docs VALUES (?,?)",(key,json.dumps(value,ensure_ascii=False)))

def get(db,key):
    row=db.execute("SELECT data FROM docs WHERE key=?",(key,)).fetchone()
    return json.loads(row[0]) if row else {}

def require(ok,message="Akses tidak diizinkan.",status=403):
    if not ok:
        raise HTTPException(status,message)

def password_hash(password,salt):
    return hashlib.scrypt(password.encode(),salt=salt,n=2**14,r=8,p=2,dklen=32)

def field(body,key):
    val=body.get(key,"")
    require(isinstance(val,str) and len(val)<=180,"Isian tidak valid.",400)
    return val.strip()

def create_user(db,body,admin=False):
    email=field(body,'email').lower()
    name=field(body,'name')
    role='admin' if admin else field(body,'role')
    require(admin or role in TEAM|OFFICE|{'atlet'})
    pwd=body.get('password','')
    require(name and re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+',email) and isinstance(pwd,str) and 10<=len(pwd)<=160,
            'Periksa nama, email dan kata sandi minimal 10 karakter.',400)
    uid=secrets.token_hex(12)
    p=dict(uid=uid,name=name,role=role,approved=admin or role=='atlet',createdAt=int(time.time()*1000))
    nim=None
    if role=='atlet':
        club=get(db,'ukm/'+field(body,'ukm'))
        nim=field(body,'nim').upper()
        sex=field(body,'sex')
        require(club and nim and sex in ('L','P'),'Lengkapi NIM, UKM dan jenis kelamin.',400)
        p.update(ukm=club['id'],cabor=club['cabor'],nim=nim,sex=sex)
    elif role in TEAM:
        club=get(db,'ukm/'+field(body,'ukm'))
        require(club,'Pilih UKM yang diajukan.',400)
        p.update(ukmList=[club['id']],allUkm=False)
    salt=secrets.token_bytes(16)
    try:
        db.execute("INSERT INTO accounts VALUES (?,?,?,?,?)",(uid,email,nim,salt,password_hash(pwd,salt)))
    except sqlite3.IntegrityError:
        raise HTTPException(409,"Email atau NIM sudah digunakan.")
    put(db,'profil/'+uid,p)
    put(db,'kontak/'+uid,dict(email=email))
    return p

def setup():
    with connection() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS accounts(uid TEXT PRIMARY KEY,email TEXT UNIQUE,nim TEXT UNIQUE,salt BLOB,digest BLOB);
        CREATE TABLE IF NOT EXISTS docs(key TEXT PRIMARY KEY,data TEXT);
        CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY,uid TEXT,expires REAL);
        CREATE TABLE IF NOT EXISTS owner(uid TEXT PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS attempts(ip TEXT,ts REAL);
        """)
        if not db.execute("SELECT 1 FROM accounts LIMIT 1").fetchone():
            for code,sport in CLUBS.items():
                key="u-"+code
                put(db,"ukm/"+key,dict(id=key,name='UKM '+sport,cabor=sport,desc=''))
            owner=create_user(db,dict(name="Admin ESA JUARA",email=input("Email admin pertama: "),
                        password=getpass.getpass("Kata sandi admin (minimal 10 karakter): ")),True)
            db.execute("INSERT INTO owner VALUES (?)",(owner['uid'],))

def primary(db,p):
    return p['role']=='admin' and bool(db.execute("SELECT 1 FROM owner WHERE uid=?",(p['uid'],)).fetchone())

def set_access(db,actor,body):
    require(primary(db,actor))
    id=field(body,'id')
    role=field(body,'role')
    p=get(db,'profil/'+id)
    require(id!=actor['uid'] and p and role in TEAM|OFFICE|{'admin','atlet'})
    approved=body.get('approved') is True
    all_clubs=role in TEAM and body.get('allUkm') is True
    clubs=body.get('ukmList',[]) if role in TEAM else []
    require(isinstance(clubs,list) and all(isinstance(k,str) and get(db,'ukm/'+k) for k in clubs))
    require(not approved or role not in TEAM or all_clubs or clubs,'Pilih UKM untuk akun ini.',400)
    p.update(role=role,approved=approved,disabled=not approved,allUkm=all_clubs,ukmList=clubs)
    if role=='atlet':
        k=get(db,'ukm/'+field(body,'ukm'))
        nim=field(body,'nim').upper()
        sex=field(body,'sex')
        require(k and nim and sex in ('L','P'),'Data atlet belum lengkap.',400)
        try:
            db.execute("UPDATE accounts SET nim=? WHERE uid=?",(nim,id))
        except sqlite3.IntegrityError:
            raise HTTPException(409,"NIM sudah digunakan.")
        p.update(ukm=k['id'],cabor=k['cabor'],nim=nim,sex=sex)
    put(db,'profil/'+id,p)
    db.execute("DELETE FROM sessions WHERE uid=?",(id,))
    return {"profile":p}

@app.middleware('http')
async def headers(request:Request,call_next):
    if request.method=='POST':
        if request.headers.get('x-esa')!='1' or request.headers.get('content-type')!='application/json':
            return Response(status_code=403)
        size=request.headers.get('content-length','')
        if not size.isdigit() or int(size)>3500000:
            return Response(status_code=413)
    res=await call_next(request)
    res.headers['Cache-Control']='no-store'
    res.headers['X-Content-Type-Options']='nosniff'
    res.headers['Content-Security-Policy']="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    return res

@app.get('/')
def index():
    return HTMLResponse((ROOT/'index.html').read_text().replace('<html lang="id">','<html lang="id" data-server="true">'))

@app.get('/{asset}')
def static(asset:str):
    if asset=='favicon.ico':return Response(status_code=204)
    require(asset in {p.name for p in ROOT.iterdir() if p.suffix in {'.js','.css','.webp','.woff2','.png'}},'Tidak ditemukan',404)
    return FileResponse(ROOT/asset)

def session_id(request):
    return hashlib.sha256(request.cookies.get('esa_session','').encode()).hexdigest()

def current(db,request):
    row=db.execute("SELECT uid FROM sessions WHERE sid=? AND expires>?",(session_id(request),time.time())).fetchone()
    p=get(db,'profil/'+row[0]) if row else None
    require(p and p.get('approved'),'Masuk kembali untuk melanjutkan.',401)
    return p

@app.get('/api/status')
def status(request:Request):
    with connection() as db:
        try:
            current(db,request)
            return {'active':True}
        except HTTPException:
            return {'active':False}

@app.get('/api/clubs')
def clubs():
    with connection() as db:
        return [{k:p.get(k) for k in ('id','name','cabor')} for (data,) in db.execute(
            "SELECT data FROM docs WHERE key LIKE 'ukm/%'") for p in [json.loads(data)]]

@app.post('/api/{action}')
def change(action:str,body:dict,request:Request,response:Response):
    if action in ('signup','login'):
        with connection() as db:
            ip=request.client.host
            db.execute('DELETE FROM attempts WHERE ts<?',(time.time()-300,))
            require(db.execute('SELECT count(*) FROM attempts WHERE ip=?',(ip,)).fetchone()[0]<40,
                    'Tunggu beberapa menit sebelum mencoba kembali.',429)
            db.execute('INSERT INTO attempts VALUES (?,?)',(ip,time.time()))
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        if action=='logout':
            db.execute("DELETE FROM sessions WHERE sid=?",(session_id(request),))
            response.delete_cookie('esa_session')
            return {}
        if action in ('signup','login'):
            if action=='signup':
                p=create_user(db,body)
                if not p['approved']:
                    return {'pending':True}
            else:
                user=db.execute("SELECT * FROM accounts WHERE email=?",(field(body,'email').lower(),)).fetchone()
                pwd=body.get('password','')
                require(isinstance(pwd,str) and len(pwd)<=160)
                digest=password_hash(pwd,user['salt'] if user else bytes(16))
                require(user and hmac.compare_digest(digest,user['digest']),'Email atau kata sandi tidak sesuai.',401)
                p=get(db,'profil/'+user['uid'])
                require(p.get('approved'),'Akun belum disetujui admin.',403)
            token=secrets.token_urlsafe(32)
            db.execute("DELETE FROM sessions WHERE expires<=? OR sid=?",(time.time(),session_id(request)))
            db.execute("INSERT INTO sessions VALUES (?,?,?)",(hashlib.sha256(token.encode()).hexdigest(),p['uid'],time.time()+28800))
            response.set_cookie('esa_session',token,httponly=True,samesite='strict',secure=request.url.scheme=='https',max_age=28800)
            return {'uid':p['uid']}
        if action=='access':return set_access(db,current(db,request),body)
        require(action=='write')
        write(db,current(db,request),field(body,'key'),body.get('value'))
        return {}

def assigned(p,club):
    if p['role']=='atlet':
        return p['ukm']==club
    return p['role'] in OFFICE|{'admin'} or p.get('allUkm') or club in p.get('ukmList',[])

def owns(p,other):
    return p['uid']==other.get('uid') or (p['role']!='atlet' and other.get('role')=='atlet' and assigned(p,other['ukm']))

def permitted(p,kind):
    if p['role']=='admin':return True
    if p['role']=='atlet':return kind in {'cek','atlet','mental','cedera','psi','fis','komen'}
    return kind in AREAS.get(p['role'],set())

@app.get('/api/state')
def state(request:Request):
    with connection() as db:
        db.execute('BEGIN')
        p=current(db,request)
        return {'uid':p['uid'],'primary':primary(db,p),'docs':visible_docs(db,p)}

def visible_docs(db,p):
    role=p['role']
    docs={k:json.loads(v) for k,v in db.execute("SELECT key,data FROM docs")}
    # Card totals are calculated before redacting individual profiles and club lists.
    counts={key.split('/',1)[1]:0 for key in docs if key.startswith('ukm/')}
    for key,d in docs.items():
        if key.startswith('profil/') and d.get('role')=='atlet' and d.get('approved') and d.get('ukm') in counts:
            counts[d['ukm']]+=1
    visible={}
    for key,d in docs.items():
        kind,id=key.split('/',1)
        mine=id==p['uid']
        if role=='admin':
            visible[key]=d
        elif kind=='profil':
            if mine:
                visible[key]=d
            elif owns(p,d):
                fields=PUBLIC if role in OFFICE|{'pengurus'} else PUBLIC|{'sex','ht','wt','bio'}
                visible[key]={k:v for k,v in d.items() if k in fields}
            elif d.get('approved') and d['role'] in TEAM:
                ids=[c for c in d.get('ukmList',[]) if assigned(p,c)]
                if ids or d.get('allUkm'):
                    clubs=counts.keys() if d.get('allUkm') else counts.keys() & set(d.get('ukmList',[]))
                    card={k:d.get(k,'') for k in ('uid','role','name','photo','gelar','lisensi','bio','keahlian','allUkm')}
                    if d.get('igPublik')=='ya':
                        card.update(ig=d.get('ig',''),igPublik='ya')
                    visible[key]={**card,'ukmList':ids,'approved':True,
                                  'cardTotals':{'athletes':sum(counts[c] for c in clubs),'clubs':len(clubs)}}
        elif kind=='kontak' and mine:
            visible[key]=d
        elif kind=='ukm' and assigned(p,id):
            visible[key]=d
        elif kind=='latihan' and assigned(p,d.get('ukm')):
            visible[key]=d
        elif kind=='pengaturan':
            visible[key]={'logo':d.get('logo','')}
        elif permitted(p,kind) and owns(p,docs.get('profil/'+(d.get('ath','') if kind=='komen' else id),{})):
            visible[key]=d
    return visible

def validate_plan(db, key, d):
    sessions=d.get('sesi')
    require(isinstance(sessions,list) and (sessions or field(d,'alasan')),
            'Isi sesi latihan atau alasan tanpa sesi.',422)
    try:
        start=date.fromisoformat(d['mulai'])
        valid=start.weekday()==0 and all(
            0 <= (date.fromisoformat(s['tgl'])-start).days < 7
            and re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',s['jam']) for s in sessions)
    except (KeyError,ValueError,TypeError):
        valid=False
    require(valid,'Periksa minggu, tanggal dan jam sesi latihan.',422)
    for (data,) in db.execute("SELECT data FROM docs WHERE key LIKE 'latihan/%' AND key<>?",(key,)):
        other=json.loads(data)
        require((other.get('ukm'),other.get('mulai'))!=(d['ukm'],d['mulai']),
                'Program minggu ini sudah tersedia. Muat ulang dan ubah program yang ada.',409)

def write(db,p,key,d):
    require(re.fullmatch('[a-z]+/[a-zA-Z0-9_-]{1,100}',key))
    kind,id=key.split('/')
    before=get(db,key)
    role=p['role']
    admin=role=='admin'
    mine=p['uid']==id
    if d is None:
        if kind=='latihan':
            require(admin or (role=='pelatih' and assigned(p,before.get('ukm'))))
        elif kind=='ukm':
            require(admin and not any(json.loads(r[0]).get('ukm')==id for r in db.execute("SELECT data FROM docs WHERE key LIKE 'profil/%'")))
        else:
            require(admin and kind in {'komen','cek','atlet'})
        db.execute("DELETE FROM docs WHERE key=?",(key,))
        return
    require(isinstance(d,dict))
    if kind=='profil':
        require(before and mine)
        d['uid']=id
        d.pop('cardTotals',None)
        for k in ('role','approved','ukmList','allUkm','ukm','nim','disabled'):
            if k in before:d[k]=before[k]
            else:d.pop(k,None)
        if before['role']=='atlet':
            require(get(db,'ukm/'+field(d,'ukm')) and d.get('sex') in ('L','P'))
            d['cabor']=get(db,'ukm/'+d['ukm'])['cabor']
        require(field(d,'name'))
        require(all(isinstance(v,str) or k in {'createdAt','updatedAt','approved','allUkm','ukmList','disabled'} for k,v in d.items()))
        require(not d.get('photo') or re.fullmatch(r'data:image/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+',d['photo']))
    elif kind=='kontak':
        require(mine and all(isinstance(v,str) or k=='updatedAt' for k,v in d.items()))
        d['email']=before['email']
    elif kind=='ukm':
        require(admin or (role=='pelatih' and before and assigned(p,id)))
        d['id']=id
    elif kind=='latihan':
        require(admin or (role=='pelatih' and assigned(p,d.get('ukm')) and (not before or assigned(p,before.get('ukm')))))
        require(get(db,'ukm/'+field(d,'ukm')))
        validate_plan(db,key,d)
        d['id']=id
    elif kind=='pengaturan':
        require(admin and id=='umum')
    else:
        target=d.get('ath') if kind=='komen' else id
        athlete=get(db,'profil/'+str(target))
        require(athlete.get('role')=='atlet' and owns(p,athlete))
        if role=='atlet':
            require(kind in {'cek','mental','cedera'})
        else:
            require(permitted(p,kind) and kind in {'cek','mental','cedera','atlet','psi','fis','cdpel','psirah','komen'})
        if kind in {'cek','mental','cedera'}:
            items=d.get('items')
            require(isinstance(items,list) and all(isinstance(i,dict) and isinstance(i.get('id'),str) for i in items))
            old={i['id']:i for i in before.get('items',[])}
            old.update({i['id']:i for i in items})
            d={'items':list(old.values())[-600:],'ukm':athlete['ukm']}
        if kind=='komen':
            require(not before or before.get('ath')==target)
    put(db,key,d)

if __name__=='__main__':
    import uvicorn
    os.umask(0o077)
    setup()
    uvicorn.run(app,host='127.0.0.1',port=4173)
