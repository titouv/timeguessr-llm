
Your goal is to make a benchmark tool that will test the capabilities of LLM (with vision) against the data from the Timeguessr project

The goal of the LLM will be given the image, predict the year and the location

To compute the points you can look at the timeguessr-llm/timeguessr.html file

You'll use the vercel ai sdk to easily benchmark between different models. Ideally run them in parrallel for each image

You'll make a CLI with live updating result using the Ink library

You'll manage everything inside timeguessr.html

The data scraped is located inside timeguessr-scraper/raw.jsonl, the format being this one:
{"source":"https://timeguessr.com/game-settings","fetchedAt":"2025-08-09T07:59:03.691Z","arrayLength":7,"playArray":[{"URL":"https://images.timeguessr.com/c1810855-d141-4f04-8bb6-768ab7531afc.jpg","Year":"1989","Location":{"lat":52.5155587680601,"lng":13.3773802380921},"Description":"East German border guards appear through a gap in the Berlin Wall.","License":"Public domain, via Wikimedia Commons","Country":"Germany"}]}
