# strips/app.sh out seed light times az dist W H [level] : in the background, log beside
cd "$(dirname "$0")/.."; node appshot.cjs strips/$1.jpg $2 $3 $4 $5 $6 $7 $8 $9 > strips/$1.log 2>&1; echo done >> strips/$1.log
