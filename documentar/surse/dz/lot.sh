export PYTHONPATH=$PWD
q(){ for x in "$@"; do bash una.sh ${x%:*}.py ${x#*:}; done; }
q tero:allo tero:spino tero:velo tero:ovi tero:elop patru:stego patru:struthio patru:palud patru:iguan patru:transy zbor:alba apa:ihtio apa:mosa &
q tero:carno tero:dilo tero:bambi tero:balaur patru:anky patru:magy patru:telma patru:zalm zbor:hatz zbor:ptera apa:plesio apa:mega &
wait
