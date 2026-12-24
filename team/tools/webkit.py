# the site in Safari's engine (WebKitGTK): python3 shot.py WxH light|dark out "js that scrolls;…" url
import sys,gi,time,json
gi.require_version('Gtk','3.0'); gi.require_version('Gdk','3.0'); gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,Gdk,WebKit2,GLib
w,h=map(int,sys.argv[1].split('x')); theme=sys.argv[2]; out=sys.argv[3]; steps=[x for x in sys.argv[4].split('||')]; url=sys.argv[5]
ctx=WebKit2.WebContext.new_ephemeral(); ctx.set_tls_errors_policy(WebKit2.TLSErrorsPolicy.IGNORE) if hasattr(ctx,'set_tls_errors_policy') else None
ucm=WebKit2.UserContentManager()
ucm.add_script(WebKit2.UserScript.new("try{localStorage.setItem('live.theme',JSON.stringify('%s'))}catch(e){};window.__err=[];addEventListener('error',e=>__err.push(String(e.message)+' '+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>__err.push('rej '+String(e.reason)));"%theme,WebKit2.UserContentInjectedFrames.TOP_FRAME,WebKit2.UserScriptInjectionTime.START,None,None))
v=WebKit2.WebView(web_context=ctx,user_content_manager=ucm)
s=v.get_settings(); s.set_enable_webgl(True); s.set_enable_write_console_messages_to_stdout(True)
try: s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS)
except Exception as e: print('hw',e)
if w<900: s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1')
win=Gtk.OffscreenWindow() if False else Gtk.Window(); win.set_decorated(False); win.set_default_size(w,h); win.add(v); v.set_size_request(w,h); win.show_all()
n=[0]
def js(code,cb=None):
    def done(o,r):
        try: x=o.evaluate_javascript_finish(r); val=x.to_string()
        except Exception as e: val='JS '+str(e)
        if cb: cb(val)
    v.evaluate_javascript(code,-1,None,None,None,done)
def snap(k,then):
    pb=Gdk.pixbuf_get_from_window(win.get_window(),0,0,w,h)
    pb.savev('%s-%d.png'%(out,k),'png',[],[])
    then()
def step(k):
    if k>=len(steps):
        js("JSON.stringify([innerWidth,innerHeight,document.documentElement.scrollWidth,__err])",lambda x:(print(x),Gtk.main_quit())); return False
    js(steps[k]); GLib.timeout_add(int(__import__('os').environ.get('PAUSE','2200')),lambda:(snap(k+1,lambda:step(k+1)),False)[1]); return False
def loaded(o,e):
    if e==WebKit2.LoadEvent.FINISHED and not n[0]: n[0]=1; GLib.timeout_add(2000,lambda:step(0))
v.connect('load-changed',loaded); v.load_uri(url)
GLib.timeout_add(55000,Gtk.main_quit); Gtk.main()
