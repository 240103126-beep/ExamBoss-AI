const bindWithoutPlannerShortcuts=bindExtra;
bindExtra=function(){
  bindWithoutPlannerShortcuts();
  if(view!=='timetable')return;
  const today=$('#plan-today');if(!today||$('#plan-tomorrow'))return;
  const button=document.createElement('button');button.id='plan-tomorrow';button.type='button';button.className='text-button';
  button.textContent=({ru:'Завтра',en:'Tomorrow',kz:'Ертең'})[lang]||'Tomorrow';
  button.onclick=()=>{plannerDay=dayShift(localToday(),1);render()};
  today.insertAdjacentElement('afterend',button);
};
