"""Ministry content for the games (Dawn, Nov 28 2026: "all of them", and every future game includes the ministry wherever possible).

Every ministry clue, puzzle, card or lock points at an item already in the bank (`@<id>`), which was checked against the
book or an official MFM source when it went into the bank. These helpers find that item and check that the words a game
uses (an answer, a book title, a date) really appear in it, so a game can never say more than its source says.
  js/quiz-bank.json      packs mfm, olukoya, shade, go-books (the G.O.'s books)
  js/quiz/oni-books.json Pastor Olumide Oni's books
"""
import json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PACKS = {'mfm', 'olukoya', 'shade', 'go-books', 'oni-books'}
_items = None


def items():
    global _items
    if _items is None:
        qs = json.load(open(os.path.join(ROOT, 'js', 'quiz-bank.json'), encoding='utf-8'))['questions']
        qs += json.load(open(os.path.join(ROOT, 'js', 'quiz', 'oni-books.json'), encoding='utf-8'))
        _items = {q['id']: q for q in qs if q.get('pack') in PACKS}
    return _items


def item(i):
    return items().get(i.lstrip('@'))


def filled(q):
    """the question with its blank filled by the right answer (book titles, quotes)"""
    return q['q'].replace('____', q['options'][q['answer']])


def text(q):
    """everything the source item says: filled question, right answer, explanation, source label"""
    return ' '.join([filled(q), q['options'][q['answer']], q.get('explain', ''), q['source']['label']])


def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", ' ', s.lower().replace('’', "'").replace("'", ''))).strip()


def says(q, phrase):
    return norm(phrase) in norm(text(q))


def quote(q):
    """the quoted line of a 'Finish the title / line' item, filled in"""
    m = re.search(r'“(.*)”', filled(q))
    return m.group(1) if m else q.get('explain', '')


def book_of(q):
    """(title, author) for a book item"""
    if q['pack'] == 'oni-books':
        m = re.search(r'line from (.+?): “', q['q'])
        return (m.group(1) if m else ''), 'Pastor Olumide Oni'
    if q['pack'] == 'go-books':
        m = re.search(r'“(.*)”', filled(q))
        return (m.group(1) if m else q['options'][q['answer']]), 'Dr. D.K. Olukoya'
    return '', ''


def src(q):
    return {'label': q['source']['label'], 'url': q['source']['url']}


def check(ref, words, where):
    """returns (item, problems)"""
    q = item(ref)
    if not q:
        return None, [f'{where}: no bank item {ref}']
    bad = [f'{where}: "{w}" is not in bank item {ref}: {text(q)[:120]}' for w in words if w and not says(q, w)]
    return q, bad


def show(q):
    """the line a game shows after the answer: the book's own words, the book title, or the source's explanation"""
    if q['pack'] == 'oni-books':
        t, _ = book_of(q)
        return f'“{quote(q)}” (Pastor Olumide Oni, {t})'
    if q['pack'] == 'go-books' and q['q'].startswith('Finish the title'):
        return f'“{book_of(q)[0]}” is a book by Dr. D.K. Olukoya, the G.O. of MFM.'
    return q.get('explain', '') or filled(q)
