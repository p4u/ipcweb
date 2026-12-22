import test from 'node:test';
import assert from 'node:assert/strict';
import { parseClock, toInstant } from '../src/lib/time.mjs';
import { parseVideo } from '../src/lib/youtube.mjs';

const day = (s) => new Date(`${s}T00:00:00Z`);

test('times are read the way editors write them', () => {
  assert.deepEqual(parseClock('9:00 am'), [9, 0]);
  assert.deepEqual(parseClock('12:00 PM'), [12, 0]);
  assert.deepEqual(parseClock('12:15 am'), [0, 15]);
  assert.deepEqual(parseClock('19:30'), [19, 30]);
  assert.deepEqual(parseClock('7pm'), [19, 0]);
  for (const bad of ['25:00', '13 pm', 'noon', '9', '']) assert.throws(() => parseClock(bad));
});

test('local time becomes the right instant in summer, winter and on clock changes', () => {
  const la = 'America/Los_Angeles';
  assert.equal(toInstant(day('2026-12-06'), '9:00 am', la).toISOString(), '2026-12-06T17:00:00.000Z');
  assert.equal(toInstant(day('2026-07-12'), '9:00 am', la).toISOString(), '2026-07-12T16:00:00.000Z');
  assert.equal(toInstant(day('2026-03-08'), '9:00 am', la).toISOString(), '2026-03-08T16:00:00.000Z');
  assert.equal(toInstant(day('2026-11-01'), '9:00 am', la).toISOString(), '2026-11-01T17:00:00.000Z');
  assert.equal(toInstant(day('2026-07-12'), '19:00', 'Asia/Jerusalem').toISOString(), '2026-07-12T16:00:00.000Z');
});

test('every kind of YouTube address gives the same video', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=Pm3FXeHBqCQ',
    'https://www.youtube.com/watch?v=Pm3FXeHBqCQ&t=12s',
    'https://youtu.be/Pm3FXeHBqCQ?si=abc',
    'https://www.youtube.com/live/Pm3FXeHBqCQ',
    'https://m.youtube.com/shorts/Pm3FXeHBqCQ',
  ]) assert.equal(parseVideo(url)?.id, 'Pm3FXeHBqCQ', url);
  assert.match(parseVideo('https://www.youtube.com/playlist?list=PL123').embed, /list=PL123/);
  assert.equal(parseVideo('https://vimeo.com/1'), null);
  assert.equal(parseVideo('hello'), null);
});
