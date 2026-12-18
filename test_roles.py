"""Run with python -m unittest test_roles. No existing database is used."""
import unittest
import sqlite3
import server

class AccessRules(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:')
        self.db.executescript('''
          CREATE TABLE docs(key TEXT PRIMARY KEY,data TEXT);
          CREATE TABLE owner(uid TEXT PRIMARY KEY);
          CREATE TABLE accounts(uid TEXT PRIMARY KEY,nim TEXT UNIQUE);
          CREATE TABLE sessions(uid TEXT);
          INSERT INTO owner VALUES ('utama');
        ''')
        self.owner={'uid':'utama','role':'admin','approved':True}
        self.staff={'uid':'staff','name':'Staf','role':'pengurus','ukmList':['a'],'approved':True}
        for p in [self.owner,self.staff]:
            server.put(self.db,'profil/'+p['uid'],p)
        for club in ['a','b']:
            server.put(self.db,'ukm/'+club,{'id':club,'cabor':'Sport'})
            server.put(self.db,'profil/'+club,{'uid':club,'ukm':club,'name':'Atlet','role':'atlet','approved':True})
            for key in ['kontak','cek','mental','cedera','atlet','psi','fis','cdpel']:
                server.put(self.db,key+'/'+club,{'items':[]})

    def tearDown(self):
        self.db.close()

    def test_scoped_roles(self):
        for role in server.TEAM:
            with self.subTest(role=role):
                docs=server.visible_docs(self.db,{**self.staff,'role':role})
                self.assertIn('profil/a',docs)
                self.assertIn('ukm/a',docs)
                self.assertFalse(any(key.endswith('/b') for key in docs))
                self.assertNotIn('kontak/a',docs)
                for k in ['cek','mental','cedera','psi','fis','cdpel']:
                    self.assertEqual(k+'/a' in docs,k in server.AREAS.get(role,set()))

    def test_all_clubs(self):
        for role in server.OFFICE|{'admin'}:
            with self.subTest(role=role):
                docs=server.visible_docs(self.db,{**self.staff,'role':role})
                for club in ['a','b']:
                    self.assertIn('profil/'+club,docs)
                    self.assertIn('ukm/'+club,docs)
                    if role!='admin':
                        for key in ['mental','cek','cedera','kontak']:
                            self.assertNotIn(key+'/'+club,docs)

    def test_athlete(self):
        docs=server.visible_docs(self.db,server.get(self.db,'profil/a'))
        self.assertIn('kontak/a',docs)
        self.assertIn('mental/a',docs)
        self.assertNotIn('profil/b',docs)
        self.assertNotIn('mental/b',docs)

    def test_staff_card(self):
        coach={**self.staff,'role':'pelatih','disabled':False,'ukmList':['a','b'],'ig':'nama_uji',
               'str':'privat','lisensi':'Pelatih tingkat 2','bio':'Tentang pelatih'}
        server.write(self.db,self.owner,'ukm/c',{'name':'Ketiga'})
        server.put(self.db,'profil/staff',coach)
        athlete=server.get(self.db,'profil/a')
        docs=server.visible_docs(self.db,athlete)
        public=docs['profil/staff']
        self.assertEqual(public['cardTotals'],{'athletes':2,'clubs':2})
        self.assertEqual(public['ukmList'],['a'])
        self.assertEqual(public['lisensi'],coach['lisensi'])
        self.assertEqual(public['bio'],coach['bio'])
        self.assertNotIn('ig',public)
        self.assertNotIn('str',public)
        self.assertNotIn('profil/b',docs)
        self.assertNotIn('ukm/b',docs)
        server.write(self.db,coach,'profil/staff',{**coach,'disabled':True,'igPublik':'ya','cardTotals':{'athletes':80}})
        self.assertFalse(server.get(self.db,'profil/staff')['disabled'])
        self.assertNotIn('cardTotals',server.get(self.db,'profil/staff'))
        self.assertEqual(server.visible_docs(self.db,athlete)['profil/staff']['ig'],'nama_uji')
        server.put(self.db,'profil/staff',{**coach,'allUkm':True})
        self.assertEqual(server.visible_docs(self.db,athlete)['profil/staff']['cardTotals']['clubs'],3)

    def test_week_plans(self):
        coach={**self.staff,'role':'pelatih'}
        plan={'ukm':'a','mulai':'2026-12-14','sesi':[{'tgl':'2026-12-20','jam':'08:30'}]}
        for invalid in [{'ukm':'b'}, {'sesi':[]}, {'sesi':[],'alasan':' '},
                        {'mulai':'2026-12-15'}, {'sesi':[{'tgl':'2026-12-21','jam':'08:30'}]},
                        {'sesi':[{'tgl':'2026-12-14','jam':'25:00'}]}]:
            with self.subTest(invalid=invalid), self.assertRaises(server.HTTPException):
                server.write(self.db,coach,'latihan/week1',{**plan,**invalid})
        with self.assertRaises(server.HTTPException):
            server.write(self.db,self.staff,'latihan/week1',plan.copy())
        server.write(self.db,coach,'latihan/week1',plan.copy())
        with self.assertRaises(server.HTTPException):
            server.write(self.db,coach,'latihan/other',plan.copy())
        server.write(self.db,coach,'latihan/week1',{**plan,'sesi':[],'alasan':'GOR direnovasi'})
        docs=server.visible_docs(self.db,server.get(self.db,'profil/a'))
        self.assertEqual(docs['latihan/week1']['alasan'],'GOR direnovasi')
        self.assertNotIn('latihan/week1',server.visible_docs(self.db,server.get(self.db,'profil/b')))

    def test_primary(self):
        self.assertTrue(server.primary(self.db,self.owner))
        self.assertFalse(server.primary(self.db,{**self.staff,'role':'admin'}))
        self.db.execute("INSERT INTO sessions VALUES ('staff')")
        p=server.set_access(self.db,self.owner,dict(id='staff',role='pelatih',approved=True,ukmList=['b']))['profile']
        docs=server.visible_docs(self.db,p)
        self.assertNotIn('profil/a',docs)
        self.assertIn('profil/b',docs)
        self.assertEqual(self.db.execute('SELECT count(*) FROM sessions').fetchone()[0],0)
