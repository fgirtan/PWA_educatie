cd /tmp/claude-0/s/434669723484/scratchpad/ist; W=$1; S=$2; shift 2
A=($@); for j in 0 1 2; do L=(); for ((i=j;i<${#A[@]};i+=3)); do L+=(${A[i]}); done; [ ${#L[@]} -gt 0 ] && ../proto/bv/bin/python ma.py $W $S ${L[@]} > ma$j.log 2>&1 & done; wait; grep -h "^gata\|Error\|line " ma[012].log
