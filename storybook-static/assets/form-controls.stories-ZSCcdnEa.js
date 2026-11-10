import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{t as r}from"./cn-DUI4oBfX.js";import{n as i,t as a}from"./check-B_XOkTOS.js";import{a as o,i as s,n as c,o as l,r as u,t as d}from"./label-DcbCn-AB.js";import{n as f,t as p}from"./radio-DeJrOuDt.js";var m,h,g;function _(){return(_=e((()=>{i(),m=t(),h=n(),g=(0,m.forwardRef)(function({className:e,...t},n){return(0,h.jsxs)(`span`,{className:r(`relative inline-flex size-5.5 flex-none`,e),children:[(0,h.jsx)(`input`,{ref:n,type:`checkbox`,className:`peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-md border-2 border-ink-3 checked:border-0 checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45`,...t}),(0,h.jsx)(a,{size:14,strokeWidth:2.5,"aria-hidden":`true`,className:`pointer-events-none absolute inset-0 m-auto text-primary-on opacity-0 peer-checked:opacity-100`})]})}),g.__docgenInfo={description:`22 px checkbox (Inputs: Checkbox): native input for semantics, drawn box for the design.`,methods:[],displayName:`Checkbox`}})))()}var v,y,b;function x(){return(x=e((()=>{v=t(),y=n(),b=(0,v.forwardRef)(function({checked:e,onCheckedChange:t,disabled:n,className:i,...a},o){return(0,y.jsx)(`button`,{ref:o,type:`button`,role:`switch`,"aria-checked":e,disabled:n,onClick:()=>t(!e),className:r(`relative inline-flex min-h-tap min-w-tap flex-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-45`,i),...a,children:(0,y.jsx)(`span`,{"aria-hidden":`true`,className:r(`relative block h-6.5 w-11 rounded-full transition-colors duration-micro ease-kairo`,e?`bg-primary`:`bg-ink-3`),children:(0,y.jsx)(`span`,{className:r(`absolute top-0.75 size-5 rounded-full bg-white shadow-sm transition-transform duration-micro ease-kairo`,e?`translate-x-5.25`:`translate-x-0.75`)})})})}),b.__docgenInfo={description:'44 x 26 switch (Inputs: Switch), `role="switch"`. Label it with a visible <label htmlFor> or aria-labelledby.',methods:[],displayName:`Switch`,props:{checked:{required:!0,tsType:{name:`boolean`},description:``},onCheckedChange:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(checked: boolean) => void`,signature:{arguments:[{type:{name:`boolean`},name:`checked`}],return:{name:`void`}}},description:``}},composes:[`Omit`]}})))()}var S,C,w,T,E,D;function O(){return(O=e((()=>{S=t(),_(),l(),u(),f(),x(),C=n(),w={title:`Atoms/Form controls`,component:s},T={render:()=>(0,C.jsxs)(`div`,{className:`flex max-w-sm flex-col gap-4`,children:[(0,C.jsxs)(`div`,{className:`flex flex-col gap-1.5`,children:[(0,C.jsx)(c,{htmlFor:`a`,children:`Correo`}),(0,C.jsx)(s,{id:`a`,placeholder:`tu@correo.com`})]}),(0,C.jsxs)(`div`,{className:`flex flex-col gap-1.5`,children:[(0,C.jsx)(c,{htmlFor:`b`,children:`Con error`}),(0,C.jsx)(s,{id:`b`,"aria-invalid":!0,defaultValue:`sin arroba`,"aria-describedby":`b-msg`}),(0,C.jsx)(d,{id:`b-msg`,tone:`error`,children:`Ese correo no parece válido.`})]}),(0,C.jsxs)(`div`,{className:`flex flex-col gap-1.5`,children:[(0,C.jsx)(c,{htmlFor:`c`,children:`Denso (44 px)`}),(0,C.jsx)(s,{id:`c`,dense:!0})]}),(0,C.jsxs)(`div`,{className:`flex flex-col gap-1.5`,children:[(0,C.jsx)(c,{htmlFor:`d`,children:`Descripción`}),(0,C.jsx)(o,{id:`d`})]})]})},E={render:function(){let[e,t]=(0,S.useState)(!0);return(0,C.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,C.jsxs)(`label`,{className:`flex items-center gap-3 text-sm`,children:[(0,C.jsx)(g,{defaultChecked:!0}),` Marcado`]}),(0,C.jsxs)(`label`,{className:`flex items-center gap-3 text-sm`,children:[(0,C.jsx)(g,{}),` Sin marcar`]}),(0,C.jsxs)(`label`,{className:`flex items-center gap-3 text-sm`,children:[(0,C.jsx)(p,{name:`r`,defaultChecked:!0}),` Opción A`]}),(0,C.jsxs)(`label`,{className:`flex items-center gap-3 text-sm`,children:[(0,C.jsx)(p,{name:`r`}),` Opción B`]}),(0,C.jsxs)(`div`,{className:`flex items-center gap-2 text-sm`,children:[(0,C.jsx)(`span`,{id:`sw`,children:`Recordatorios`}),(0,C.jsx)(b,{"aria-labelledby":`sw`,checked:e,onCheckedChange:t}),(0,C.jsx)(b,{"aria-label":`Deshabilitado`,checked:!1,onCheckedChange:()=>void 0,disabled:!0})]})]})}},D=[`Inputs`,`Toggles`],T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="a">Correo</Label>
        <Input id="a" placeholder="tu@correo.com" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="b">Con error</Label>
        <Input id="b" aria-invalid defaultValue="sin arroba" aria-describedby="b-msg" />
        <FieldMessage id="b-msg" tone="error">
          Ese correo no parece válido.
        </FieldMessage>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="c">Denso (44 px)</Label>
        <Input id="c" dense />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="d">Descripción</Label>
        <Textarea id="d" />
      </div>
    </div>
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [on, setOn] = useState(true);
    return <div className="flex flex-col gap-4">
        <label className="flex items-center gap-3 text-sm">
          <Checkbox defaultChecked /> Marcado
        </label>
        <label className="flex items-center gap-3 text-sm">
          <Checkbox /> Sin marcar
        </label>
        <label className="flex items-center gap-3 text-sm">
          <Radio name="r" defaultChecked /> Opción A
        </label>
        <label className="flex items-center gap-3 text-sm">
          <Radio name="r" /> Opción B
        </label>
        <div className="flex items-center gap-2 text-sm">
          <span id="sw">Recordatorios</span>
          <Switch aria-labelledby="sw" checked={on} onCheckedChange={setOn} />
          <Switch aria-label="Deshabilitado" checked={false} onCheckedChange={() => undefined} disabled />
        </div>
      </div>;
  }
}`,...E.parameters?.docs?.source}}}})))()}O();export{T as Inputs,E as Toggles,D as __namedExportsOrder,w as default};