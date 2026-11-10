import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./plus-EfxSBaRq.js";import{n as i,t as a}from"./settings-Dv0glLm2.js";import{i as o,n as s,t as c}from"./button-DCKRHpgu.js";var l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o(),l=t(),u={title:`Atoms/Button`,component:c},d=[`primary`,`secondary`,`outline`,`ghost`,`danger`,`dangerGhost`,`ember`],f={args:{children:`Guardar`},render:e=>(0,l.jsx)(`div`,{className:`flex flex-col gap-4`,children:d.map(t=>(0,l.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,l.jsx)(c,{...e,variant:t,children:t}),(0,l.jsx)(c,{...e,variant:t,icon:(0,l.jsx)(r,{size:18,"aria-hidden":`true`}),children:`Con icono`}),(0,l.jsx)(c,{...e,variant:t,disabled:!0,children:`Deshabilitado`}),(0,l.jsx)(c,{...e,variant:t,loading:!0,loadingLabel:`Guardando…`,children:`Cargando`})]},t))})},p={args:{children:`Botón`},render:e=>(0,l.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[[40,44,48,52].map(t=>(0,l.jsxs)(c,{...e,size:t,children:[t,` px`]},t)),(0,l.jsx)(s,{label:`Ajustes`,children:(0,l.jsx)(a,{size:20,strokeWidth:1.75,"aria-hidden":`true`})}),(0,l.jsx)(s,{label:`Ajustes`,shape:`circle`,children:(0,l.jsx)(a,{size:20,strokeWidth:1.75,"aria-hidden":`true`})})]})},m=[`Variants`,`Sizes`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Guardar'
  },
  render: args => <div className="flex flex-col gap-4">
      {variants.map(variant => <div key={variant} className="flex flex-wrap items-center gap-3">
          <Button {...args} variant={variant}>
            {variant}
          </Button>
          <Button {...args} variant={variant} icon={<Plus size={18} aria-hidden="true" />}>
            Con icono
          </Button>
          <Button {...args} variant={variant} disabled>
            Deshabilitado
          </Button>
          <Button {...args} variant={variant} loading loadingLabel="Guardando…">
            Cargando
          </Button>
        </div>)}
    </div>
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Botón'
  },
  render: args => <div className="flex flex-wrap items-center gap-3">
      {([40, 44, 48, 52] as const).map(size => <Button key={size} {...args} size={size}>
          {size} px
        </Button>)}
      <IconButton label="Ajustes">
        <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
      </IconButton>
      <IconButton label="Ajustes" shape="circle">
        <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
      </IconButton>
    </div>
}`,...p.parameters?.docs?.source}}}})))()}h();export{p as Sizes,f as Variants,m as __namedExportsOrder,u as default};