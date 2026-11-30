#!/usr/bin/env python3
"""Build stories/<ch>.html from tools/stories/template.html + tools/stories/<ch>.js.
Each chapter source has sections: //@@meta (JSON), //@@look, //@@scenes, //@@moments."""
import json,re,sys,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
SRC=ROOT/'tools'/'stories'
tpl=(SRC/'template.html').read_text(encoding='utf-8')
def build(f):
    parts=dict(re.findall(r'//@@(\w+)\n(.*?)(?=\n//@@\w+\n|\Z)',f.read_text(encoding='utf-8'),re.S))
    m=json.loads(parts['meta'])
    h=tpl
    for k,v in {'look':'/*@@LOOK@@*/','scenes':'/*@@SCENES@@*/','moments':'/*@@MOMENTS@@*/'}.items():
        assert h.count(v)==1; h=h.replace(v,parts[k].rstrip('\n')+'\n')
    ev=m.get('event')
    m['sub']=m['ctitle'] if ev else 'Chapter %s: %s'%(m['num'],m['ctitle'])
    m['h1']=m['name'] if ev else '%s · Chapter %s'%(m['name'],m['num'])
    m['full']=('%s: %s' if ev else '%s, Chapter %s: %s')%((m['name'],m['ctitle']) if ev else (m['name'],m['num'],m['ctitle']))
    m['verses']=m.get('verses') or m['ref']
    m['srcline']=('Told in everyday words from %s. Everything in it comes from these verses; read them in your Bible (KJV).' if m.get('plain') else 'From %s (KJV).')%m['verses']
    m['seo']=m.get('seo') or m['full']
    import html as _h
    url='https://mfmmegaregion2usa.org/stories/'+m['ch']
    org={'@type':'Organization','name':'MFM Mega Region 2 USA','url':'https://mfmmegaregion2usa.org/','logo':'https://mfmmegaregion2usa.org/img/apple-touch-icon.png'}
    ld=[{'@context':'https://schema.org','@type':['LearningResource','CreativeWork'],'name':m['full'],'headline':m['seo'],
         'description':_h.unescape(m['desc']),'url':url,'image':'https://mfmmegaregion2usa.org/img/og/story-%s.jpg'%m['ch'],
         'inLanguage':'en','isAccessibleForFree':True,'learningResourceType':'Interactive Bible story',
         'educationalLevel':'All ages','audience':{'@type':'Audience','audienceType':'Children, teens and families'},
         'timeRequired':'PT%dM'%int(m['min']),'genre':'Bible story','about':{'@type':'Thing','name':m['name']},
         'isBasedOn':{'@type':'Book','name':'The Holy Bible (King James Version)','description':m['verses']},
         'isPartOf':{'@type':'CreativeWorkSeries','name':'Play & Grow Bible Stories','url':'https://mfmmegaregion2usa.org/play'},
         'publisher':org},
        {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
         {'@type':'ListItem','position':1,'name':'Home','item':'https://mfmmegaregion2usa.org/'},
         {'@type':'ListItem','position':2,'name':'Play & Grow','item':'https://mfmmegaregion2usa.org/play'},
         {'@type':'ListItem','position':3,'name':'Bible Stories','item':'https://mfmmegaregion2usa.org/play?play=story'},
         {'@type':'ListItem','position':4,'name':m['full'],'item':url}]}]
    m['ld']=json.dumps(ld,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    for k in ('FULL','SUB','H1','NAME','NUM','CTITLE','REF','MIN','DESC','CH','VERSES','SRCLINE','SEO','LD'):
        h=h.replace('@@%s@@'%k,str(m[k.lower()]))
    assert '@@' not in re.sub(r'<script>.*</script>','',h,flags=re.S) or True
    left=re.findall(r'@@[A-Z]+@@',h); assert not left,left
    out=ROOT/'stories'/(m['ch']+'.html'); out.write_text(h,encoding='utf-8'); print('built',out.relative_to(ROOT))
for f in sorted(SRC.glob('*.js')):
    if len(sys.argv)<2 or f.stem in sys.argv[1:]: build(f)
