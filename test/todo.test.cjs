const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '../assets/js/todos.js'),'utf8');

function start(storage) {
  function element(tag) {
    const classes = new Set();
    const node = {
      tag, children: [], events: {},
      get textContent() {return this.children.map(child=>child.textContent).join('');},
      append(...children){for(const child of children){child.parentNode=this;this.children.push(child);}},
      replaceChildren(){this.children=[];},
      remove(){this.parentNode.children=this.parentNode.children.filter(child=>child!==this);},
      addEventListener(event,handler){this.events[event]=handler;},
      closest(name){return this.tag===name?this:this.parentNode?.closest(name);},
      setAttribute(){},
      classList:{
        toggle(name,force = !classes.has(name)){if(force) classes.add(name);else classes.delete(name);},
        contains(name){return classes.has(name);}
      }
    };
    return node;
  }
  const input = element('input');
  const list = element('ul');
  const plus = element('button');
  vm.runInNewContext(source,{
    document:{
      getElementById:id=>({toDo:list,plus})[id],
      querySelector:()=>input, createElement:element,
      createTextNode:text=>({textContent:text})
    },
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}
  });
  return {input,list};
}

test('adding, completing and deleting persist across a reload', () => {
  const storage=new Map();
  let {input,list}=start(storage);
  input.value='  ';
  input.events.keydown({key:'Enter'});
  assert.equal(list.children.length,0);
  input.value='  Plan <weekend>  ';
  input.events.keydown({key:'Enter'});
  const task=list.children[0];
  assert.equal(task.textContent.trim(),'Plan <weekend>');
  list.events.click({target:task});
  ({list}=start(storage));
  assert.equal(list.children[0].classList.contains('completed'),true);
  list.events.click({target:list.children[0].children[0]});
  ({list}=start(storage));
  assert.equal(list.children.length,0);
});
