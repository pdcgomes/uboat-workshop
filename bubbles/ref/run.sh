cd "$(dirname "$0")"
# about 6 minutes. 50 and 100 mm cannot be done with this: their edge rolls up, folds over itself and would have to tear
node axi.mjs 2 22 .13 > 2.log & node axi.mjs 6 30 .3 > 6.log & node axi.mjs 20 36 .46 2 > 20.log & wait
