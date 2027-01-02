PY=../proto/bv/bin/python
a(){ for i in 0 1 2; do $PY nor.py $i 640 40; done
for n in stejar copac2 brad brad2 mesteacan plop acacia palmier palmier2 ferigaarb cicas feriga lepido iarba savana grau bradnins mar toamna primavara iarna; do $PY planta.py $n 520 40; echo planta $n; done; }
b(){ for z in vara toamna iarna; do $PY strat.py ridge wild $z 2880 20; for k in sat wild; do $PY strat.py fields $k $z 2880 20; $PY strat.py near $k $z 2880 20; done; $PY strat.py pajiste sat $z 2400 20; done; }
a 2>&1 | grep -E "^planta|^gata|Error" & b 2>&1 | grep -E "^gata|Error" & wait
