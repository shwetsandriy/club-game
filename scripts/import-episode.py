"""Import the first episode by Word paragraph style, without rewriting its prose."""
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(sys.argv[1]) as doc:
    root = ET.fromstring(doc.read('word/document.xml'))

scenes = []
title = None
choice = None
for para in root.findall('.//w:body/w:p', ns):
    text = ''.join(run.text or '' for run in para.findall('.//w:t', ns))
    if not text:
        continue
    prop = para.find('w:pPr/w:pStyle', ns)
    style = prop.get(f'{{{ns["w"]}}}val') if prop is not None else 'Normal'
    if style == 'Heading1':
        if title:
            break
        if text.startswith('Серія 1. '):
            title = text.split('. ', 1)[1]
        continue
    if not title or style == 'Note':
        continue
    if style == 'Heading2':
        scenes.append({'id': f's{len(scenes)+1}', 'title': text.split('. ', 1)[1], 'nodes': []})
        stream = scenes[-1]['nodes']
    elif style == 'Choice':
        match = re.fullmatch(r'Вибір (\d+)\. (.+)', text)
        choice = {'id': f'c{match[1]}', 'kind': 'choice', 'text': match[2], 'options': []}
        stream.append(choice)
    elif style == 'Option':
        number, label = text.split('. ', 1)
        choice['options'].append({'id': f'o{number}', 'label': label, 'nodes': []})
    elif style == 'Branch':
        if text.startswith('Спільне'):
            stream = scenes[-1]['nodes']
        else:
            index = {'першого': 0, 'другого': 1, 'третього': 2}[text.split()[1]]
            stream = choice['options'][index]['nodes']
    elif style in ('Normal', 'Action'):
        speaker, sep, line = text.partition(': ')
        if style == 'Normal' and sep:
            stream.append({'kind': 'thought' if speaker.startswith('Внутрішні') else 'dialogue',
                           'speaker': speaker, 'text': line})
        else:
            stream.append({'kind': 'narration', 'text': text})
    else:
        raise ValueError(f'Unexpected paragraph style: {style}')

assert len(scenes) == 5
choices = [node for scene in scenes for node in scene['nodes'] if node['kind'] == 'choice']
assert [len(node['options']) for node in choices] == [3, 3, 2, 2, 2]
assert all(option['nodes'] for node in choices for option in node['options'])
for scene in scenes:
    for index, node in enumerate(scene['nodes'], start=1):
        node['background'] = (
            'lobby' if scene['id'] == 's1' and index >= 11 else scene['id']
        )
        if node['kind'] == 'choice':
            for option in node['options']:
                for branch_index, line in enumerate(option['nodes'], start=1):
                    line['id'] = str(branch_index)
        else:
            node['id'] = f'line-{index}'
out = Path('src/story/episode-01.json')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({'id': 'episode-01', 'title': title, 'scenes': scenes},
                          ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
