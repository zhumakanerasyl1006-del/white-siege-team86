import os
r=os.path.dirname(os.path.abspath(__file__))
t=open(r+"/src/template.html",encoding="utf8").read()
th=open(r+"/src/three.js",encoding="utf8").read();g=open(r+"/src/game.js",encoding="utf8").read()
h=t.replace("<!--THREE-->",th,1).replace("<!--GAME-->",g,1)
os.makedirs(r+"/dist",exist_ok=True)
open(r+"/dist/White-Siege.html","w",encoding="utf8").write(h);open(r+"/dist/index.html","w",encoding="utf8").write(h);print(len(h))
