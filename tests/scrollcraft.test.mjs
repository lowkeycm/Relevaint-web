import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {runInNewContext} from 'node:vm'
import pages from '../studio/pages.mjs'

test('Each public page loads ScrollCraft once before the script that mounts it', () => {
  for (const [route, {html}] of Object.entries(pages)) {
    const scripts = [...html.matchAll(/<script\b[^>]*?\bsrc="([^"]+)"[^>]*>/g)]
      .filter(([, src]) => /\/(scrollcraft|main)\.js$/.test(src))
    assert.deepEqual(scripts.map(([, src]) => src), ['/scrollcraft.js', '/main.js'], '/' + route)
    for (const [tag] of scripts) {
      assert.match(tag, /\bdefer\b/, '/' + route)
      assert.doesNotMatch(tag, /\basync\b/, '/' + route)
    }
  }
})

test('ScrollCraft exposes its mount function and honors the initial motion preference', () => {
  const source = readFileSync('public/scrollcraft.js', 'utf8')
  for (const reduced of [false, true]) {
    const window = {}
    const matchMedia = query => ({matches: reduced && query === '(prefers-reduced-motion: reduce)'})
    runInNewContext(source, {window, matchMedia})
    assert.equal(typeof window.ScrollCraft.mount, 'function')
    assert.equal(window.ScrollCraft.reduce, reduced)
    assert.equal(window.ScrollCraft.instances.length, 0)
  }
})
