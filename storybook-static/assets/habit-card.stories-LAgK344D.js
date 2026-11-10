import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{r as n,t as r}from"./fixtures-CRjjtSTF.js";import{n as i,t as a}from"./habit-card-HBPRJU1S.js";var o,s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),i(),o=t(),s={title:`Organisms/HabitCard`,component:a,args:{habit:r.quantity,status:`in-progress`,detailsHref:`/habits/h2`,onLog:()=>void 0}},c={args:{habit:r.check,status:`pending`}},l={args:{habit:r.quantity,status:`in-progress`,step:.25,atRisk:!0}},u={args:{habit:r.multi,status:`in-progress`}},d={args:{habit:r.negative,status:`pending`}},f={args:{habit:r.calendar,status:`in-progress`}},p={args:{habit:r.calendar,status:`in-progress`,inSession:!0}},m={args:{habit:{...r.check,period:{type:`week`,target:3,done:2,days:[`L`,`M`,`X`,`J`,`V`,`S`,`D`].map((e,t)=>({label:e,name:e,state:t<2?`done`:t===4?`scheduled`:`not-scheduled`}))}},status:`in-progress`}},h=[`pending`,`in-progress`,`min-met`,`goal-met`,`missed`,`protected`],g={render:e=>(0,o.jsx)(`div`,{className:`grid max-w-3xl gap-3 md:grid-cols-2`,children:h.map(t=>(0,o.jsx)(a,{...e,habit:{...r.quantity,id:t,value:t===`goal-met`?2:t===`min-met`?1.6:.4},status:t,pendingSync:t===`in-progress`,note:t===`missed`?`Hoy no se pudo. Mañana cuenta de nuevo.`:t===`protected`?`Tu protector cubrió este día. La racha sigue en 14.`:void 0},t))})},_=[`Check`,`Quantity`,`Multi`,`Negative`,`Calendar`,`CalendarInSession`,`Weekly`,`AllStatuses`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.check!,
    status: 'pending'
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.quantity!,
    status: 'in-progress',
    step: 0.25,
    atRisk: true
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.multi!,
    status: 'in-progress'
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.negative!,
    status: 'pending'
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.calendar!,
    status: 'in-progress'
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    habit: habitFixtures.calendar!,
    status: 'in-progress',
    inSession: true
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    habit: {
      ...habitFixtures.check!,
      period: {
        type: 'week',
        target: 3,
        done: 2,
        days: ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((label, i) => ({
          label,
          name: label,
          state: i < 2 ? 'done' : i === 4 ? 'scheduled' : 'not-scheduled'
        }))
      }
    },
    status: 'in-progress'
  }
}`,...m.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: args => <div className="grid max-w-3xl gap-3 md:grid-cols-2">
      {statuses.map(status => <HabitCard key={status} {...args} habit={{
      ...habitFixtures.quantity!,
      id: status,
      value: status === 'goal-met' ? 2 : status === 'min-met' ? 1.6 : 0.4
    }} status={status} pendingSync={status === 'in-progress'} note={status === 'missed' ? 'Hoy no se pudo. Mañana cuenta de nuevo.' : status === 'protected' ? 'Tu protector cubrió este día. La racha sigue en 14.' : undefined} />)}
    </div>
}`,...g.parameters?.docs?.source}}}})))()}v();export{g as AllStatuses,f as Calendar,p as CalendarInSession,c as Check,u as Multi,d as Negative,l as Quantity,m as Weekly,_ as __namedExportsOrder,s as default};