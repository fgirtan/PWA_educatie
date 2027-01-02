cd /tmp/claude-0/s/434669723484/scratchpad/ist; W=$1; S=$2; shift 2
A=($@); for j in 0 1 2; do L=(); for ((i=j;i<${#A[@]};i+=3)); do L+=(${A[i]}); done; [ ${#L[@]} -gt 0 ] && ../proto/bv/bin/python av.py $W $S ${L[@]} > av$j.log 2>&1 & done; wait; grep -h "^gata\|Error\|line " av[012].log
