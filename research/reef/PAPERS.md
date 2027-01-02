# How to read papers in full from here (official open copies, allowed)
- **PubMed Central, open part**: `curl -s "https://pmc-oa-opendata.s3.amazonaws.com/?list-type=2&prefix=PMC9847983.&max-keys=60"` lists the files; `https://pmc-oa-opendata.s3.amazonaws.com/PMC9847983.1/PMC9847983.1.txt` is the text (.pdf, .xml and figures beside it; the .json has licence and doi). It holds PLOS, PeerJ, Scientific Reports, Frontiers, Royal Society and many more, by PMC number. No search there: find the PMC number with WebSearch ("<title> PMC").
- **arXiv**: `https://storage.googleapis.com/arxiv-dataset/arxiv/arxiv/pdf/2306/2306.09310v1.pdf` (year-month folder, number, version); list versions with `https://storage.googleapis.com/storage/v1/b/arxiv-dataset/o?prefix=arxiv/arxiv/pdf/2306/2306.09310`. Read with pdftotext -layout.
- advances.realtimerendering.com, GitHub and Wikimedia are open as well.
Save under reef/papers/full/. Read figures (jpg) where a graph holds the numbers.
