import asyncio
import json
import random
import subprocess
from pathlib import Path
import edge_tts

ISLANDS=json.loads("[[\"i001\",[\"Hoi, ik ben Axel.\",\"Ik ben dertig jaar oud.\",\"Ik woon in Leiderdorp.\",\"Ik kom uit Argentinië.\",\"Ik werk in Amsterdam.\",\"Ik werk bij een handelsbedrijf.\",\"Ik werk vooral met energiecertificaten.\",\"In mijn vrije tijd speel ik voetbal.\",\"Ik hou van koken en muziek maken.\",\"Ik probeer Nederlands te leren.\"]],[\"i002\",[\"Goedemorgen, ik bel omdat ik een vraag heb.\",\"Mijn geboortedatum is eenentwintig juni negentienhonderdzesennegentig.\",\"Mijn postcode is twee drie vijf twee, H L. Mijn huisnummer is één twee drie.\",\"Laan van Ouderzorg, één twee drie.\",\"Kunt u dat herhalen, alstublieft?\",\"Kunt u iets langzamer praten, alstublieft?\",\"Waarmee kan ik u helpen?\",\"Ik zou graag een afspraak willen maken.\",\"Heeft u verder nog vragen?\",\"Nee hoor, dat was alles. Dank u wel. Fijne dag en tot ziens!\"]],[\"i003\",[\"Moet je nog veel sets?\",\"Kunnen we om de beurt?\",\"Ik moet nog twee sets.\",\"Dit is mijn laatste set.\",\"Kun je me even spotten?\",\"Kun je me even spotten bij het bankdrukken?\",\"Gebruik je dit nog?\",\"Hoeveel sets moet je nog?\",\"Mag ik deze gebruiken als je klaar bent?\",\"Ben je klaar met dit apparaat?\"]]]")
OUT=Path("audio/maarten-fast")
OUT.mkdir(parents=True,exist_ok=True)

async def voice(text,output):
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text,"nl-NL-MaartenNeural",rate="+10%").save(str(output))
            return
        except Exception:
            if attempt==3: raise
            await asyncio.sleep(2**attempt+random.random())

async def main():
    silent=Path("/tmp/silence5.mp3")
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","5","-c:a","libmp3lame","-b:a","128k",str(silent)],check=True)
    for code,lines in ISLANDS:
        clips=[]
        print("Generating",code,flush=True)
        for i,line in enumerate(lines):
            clip=Path("/tmp")/(code+"_"+str(i)+".mp3")
            await voice(line,clip)
            clips.append(clip)
        sequence=[]
        for i,clip in enumerate(clips):
            for rep in range(2):
                sequence.append(clip)
                if i<len(clips)-1 or rep==0: sequence.append(silent)
        concat=Path("/tmp")/(code+"_concat.txt")
        concat.write_text(chr(10).join("file '"+str(file)+"'" for file in sequence)+chr(10))
        output=OUT/(code+"_maarten_rapido_2_repeticiones_5s.mp3")
        subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",str(concat),"-ar","24000","-ac","1","-c:a","libmp3lame","-b:a","128k",str(output)],check=True)
        print("Generated",str(output),output.stat().st_size,flush=True)

asyncio.run(main())
