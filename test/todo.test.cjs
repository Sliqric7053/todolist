const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../assets/js/todos.js'),'utf8');

function start(storage) {
  function element() {
    return {
      children:[], events:{}, classList:{toggle(){}}, append(...nodes){this.children.push(...nodes)},
      replaceChildren(...nodes){this.children=nodes},
      querySelector(){return this.children[1]}, focus(){}, setAttribute(){},
      addEventListener(event,handler){this.events[event]=handler},
      dispatchEvent(event){this.events[event.type]?.(event)}
    };
  }
  const ids = Object.fromEntries(['toDo','task-form','task-input','task-count','storage-status'].map(id=>[id,element()]));
  const scope = {
    document:{getElementById:id=>ids[id],createElement:element},
    window:{},Event,
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}
  };
  vm.runInNewContext(source,scope);
  return {list:ids.toDo,form:ids['task-form'],input:ids['task-input'],api:scope.window.TodoTasks};
}

test('existing storage migrates unchanged; blank input, adding, completing and deleting persist', () => {
  const key='todolist.tasks.v1';
  const storage=new Map([[key,JSON.stringify([{text:'Existing task',completed:true}])]]);
  let {form,input,list}=start(storage);
  assert.equal(list.children[0].className,'completed');
  input.value='  ';
  form.events.submit({preventDefault(){}});
  assert.equal(list.children.length,1);
  input.value='  Plan <weekend>  ';
  form.events.submit({preventDefault(){}});
  const task=list.children[1];
  assert.equal(task.children[0].children[1].textContent,'Plan <weekend>');
  const checkbox=task.children[0].children[0];
  checkbox.checked=true;
  checkbox.events.change();
  ({list}=start(storage));
  assert.equal(list.children[1].className,'completed');
  list.children[1].children[1].events.click();
  ({list}=start(storage));
  assert.equal(list.children.length,1);
  assert.equal(list.children[0].children[0].children[1].textContent,'Existing task');
});

test('confirmed suggestions count as ordinary persisted tasks',()=>{
  const storage=new Map([['todolist.tasks.v1','[]']]);
  let {api,list}=start(storage);
  assert.equal(list.children.length,0);
  api.addSuggestedSteps(['First','Second','Third','Fourth','Ignored']);
  ({list}=start(storage));
  assert.equal(list.children.length,4);
  assert.equal(list.children[1].children[0].children[1].textContent,'Second');
});
