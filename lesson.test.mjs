import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {data} from './course.js'

const lessons = JSON.parse(readFileSync(new URL('./readings.json',import.meta.url)))
test('Every lesson includes a worked example and a practice solution',()=>{
  assert.equal(lessons.length,data.length)
  for (const [id,lesson] of lessons.entries()){
    for(const key of ['title','concept','example','setup','reasoning','question','prompt','solution']){
      assert.ok(lesson[key]?.trim(),data[id][0]+' missing '+key)
    }
    assert.equal(lesson.columns.length,3)
    assert.ok(lesson.rows.length>=3)
    for(const row of lesson.rows){
      assert.equal(row.length,lesson.columns.length)
      assert.ok(row.every(text=>text.trim()))
    }
    assert.equal(lesson.choices.length,3)
    assert.equal(new Set(lesson.choices.map(([option])=>option)).size,3)
    for(const [option,explanation] of lesson.choices){
      assert.ok(option.trim() && explanation.trim())
    }
  }
})
