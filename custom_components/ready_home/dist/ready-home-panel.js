var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,ee=globalThis,h=ee.trustedTypes,te=h?h.emptyScript:``,ne=ee.reactiveElementPolyfillSupport,re=(e,t)=>e,ie={toAttribute(e,t){switch(t){case Boolean:e=e?te:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ae=(e,t)=>!l(e,t),oe={attribute:!0,type:String,converter:ie,reflect:!1,useDefault:!1,hasChanged:ae};Symbol.metadata??=Symbol(`metadata`),ee.litPropertyMetadata??=new WeakMap;var se=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=oe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??oe}static _$Ei(){if(this.hasOwnProperty(re(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(re(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(re(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ie:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ie:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??ae)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};se.elementStyles=[],se.shadowRootOptions={mode:`open`},se[re(`elementProperties`)]=new Map,se[re(`finalized`)]=new Map,ne?.({ReactiveElement:se}),(ee.reactiveElementVersions??=[]).push(`2.1.2`);var ce=globalThis,le=e=>e,ue=ce.trustedTypes,de=ue?ue.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,fe=`$lit$`,g=`lit$${Math.random().toFixed(9).slice(2)}$`,pe=`?`+g,me=`<${pe}>`,_=document,he=()=>_.createComment(``),ge=e=>e===null||typeof e!=`object`&&typeof e!=`function`,_e=Array.isArray,ve=e=>_e(e)||typeof e?.[Symbol.iterator]==`function`,ye=`[ 	
\f\r]`,be=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,xe=/-->/g,Se=/>/g,v=RegExp(`>|${ye}(?:([^\\s"'>=/]+)(${ye}*=${ye}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`,`g`),Ce=/'/g,we=/"/g,Te=/^(?:script|style|textarea|title)$/i,y=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),b=Symbol.for(`lit-noChange`),x=Symbol.for(`lit-nothing`),Ee=new WeakMap,De=_.createTreeWalker(_,129);function Oe(e,t){if(!_e(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return de===void 0?t:de.createHTML(t)}var ke=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=be;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===be?c[1]===`!--`?o=xe:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=v):(Te.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=v):o=Se:o===v?c[0]===`>`?(o=i??be,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?v:c[3]===`"`?we:Ce):o===we||o===Ce?o=v:o===xe||o===Se?o=be:(o=v,i=void 0);let d=o===v&&e[t+1].startsWith(`/>`)?` `:``;a+=o===be?n+me:l>=0?(r.push(s),n.slice(0,l)+fe+n.slice(l)+g+d):n+g+(l===-2?t:d)}return[Oe(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Ae=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ke(t,n);if(this.el=e.createElement(l,r),De.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=De.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(fe)){let t=u[o++],n=i.getAttribute(e).split(g),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Fe:r[1]===`?`?Ie:r[1]===`@`?Le:Pe}),i.removeAttribute(e)}else e.startsWith(g)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Te.test(i.tagName)){let e=i.textContent.split(g),t=e.length-1;if(t>0){i.textContent=ue?ue.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],he()),De.nextNode(),c.push({type:2,index:++a});i.append(e[t],he())}}}else if(i.nodeType===8){if(i.data===pe)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(g,e+1))!==-1;)c.push({type:7,index:a}),e+=g.length-1}}a++}}static createElement(e,t){let n=_.createElement(`template`);return n.innerHTML=e,n}};function je(e,t,n=e,r){if(t===b)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ge(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=je(e,i._$AS(e,t.values),i,r)),t}var Me=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??_).importNode(t,!0);De.currentNode=r;let i=De.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Ne(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Re(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=De.nextNode(),a++)}return De.currentNode=_,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Ne=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=x,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=je(this,e,t),ge(e)?e===x||e==null||e===``?(this._$AH!==x&&this._$AR(),this._$AH=x):e!==this._$AH&&e!==b&&this._(e):e._$litType$===void 0?e.nodeType===void 0?ve(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==x&&ge(this._$AH)?this._$AA.nextSibling.data=e:this.T(_.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Ae.createElement(Oe(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Me(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Ee.get(e.strings);return t===void 0&&Ee.set(e.strings,t=new Ae(e)),t}k(t){_e(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(he()),this.O(he()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=le(e).nextSibling;le(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Pe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=x,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=x}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=je(this,e,t,0),a=!ge(e)||e!==this._$AH&&e!==b,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=je(this,r[n+o],t,o),s===b&&(s=this._$AH[o]),a||=!ge(s)||s!==this._$AH[o],s===x?e=x:e!==x&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===x?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Fe=class extends Pe{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===x?void 0:e}},Ie=class extends Pe{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==x)}},Le=class extends Pe{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=je(this,e,t,0)??x)===b)return;let n=this._$AH,r=e===x&&n!==x||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==x&&(n===x||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Re=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){je(this,e)}},ze={M:fe,P:g,A:pe,C:1,L:ke,R:Me,D:ve,V:je,I:Ne,H:Pe,N:Ie,U:Le,B:Fe,F:Re};(0,ce.litHtmlPolyfillSupport)?.(Ae,Ne),(ce.litHtmlVersions??=[]).push(`3.3.3`);var Be=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Ne(t.insertBefore(he(),e),e,void 0,n??{})}return i._$AI(e),i},Ve=globalThis,S=class extends se{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Be(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return b}};S._$litElement$=!0,S.finalized=!0,Ve.litElementHydrateSupport?.({LitElement:S}),(0,Ve.litElementPolyfillSupport)?.({LitElement:S}),(Ve.litElementVersions??=[]).push(`4.2.2`);var He=`M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z`,Ue=`M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z`,We=`M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z`,Ge=`M18.06 23H19.72C20.56 23 21.25 22.35 21.35 21.53L23 5.05H18V1H16.03V5.05H11.06L11.36 7.39C13.07 7.86 14.67 8.71 15.63 9.65C17.07 11.07 18.06 12.54 18.06 14.94V23M1 22V21H16.03V22C16.03 22.54 15.58 23 15 23H2C1.45 23 1 22.54 1 22M16.03 15C16.03 7 1 7 1 15H16.03M1 17H16V19H1V17Z`,Ke=`M8.35,3C9.53,2.83 10.78,4.12 11.14,5.9C11.5,7.67 10.85,9.25 9.67,9.43C8.5,9.61 7.24,8.32 6.88,6.54C6.5,4.77 7.17,3.19 8.35,3M15.5,3C16.69,3.19 17.35,4.77 17,6.54C16.62,8.32 15.37,9.61 14.19,9.43C13,9.25 12.35,7.67 12.71,5.9C13.08,4.12 14.33,2.83 15.5,3M3,7.6C4.14,7.11 5.69,8 6.5,9.55C7.26,11.13 7,12.79 5.87,13.28C4.74,13.77 3.2,12.89 2.41,11.32C1.62,9.75 1.9,8.08 3,7.6M21,7.6C22.1,8.08 22.38,9.75 21.59,11.32C20.8,12.89 19.26,13.77 18.13,13.28C17,12.79 16.74,11.13 17.5,9.55C18.31,8 19.86,7.11 21,7.6M19.33,18.38C19.37,19.32 18.65,20.36 17.79,20.75C16,21.57 13.88,19.87 11.89,19.87C9.9,19.87 7.76,21.64 6,20.75C5,20.26 4.31,18.96 4.44,17.88C4.62,16.39 6.41,15.59 7.47,14.5C8.88,13.09 9.88,10.44 11.89,10.44C13.89,10.44 14.95,13.05 16.3,14.5C17.41,15.72 19.26,16.75 19.33,18.38Z`,qe=`M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M19,3H14.82C14.4,1.84 13.3,1 12,1C10.7,1 9.6,1.84 9.18,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M12,3A1,1 0 0,1 13,4A1,1 0 0,1 12,5A1,1 0 0,1 11,4A1,1 0 0,1 12,3Z`,Je=[`box`,`pack`,`piece`],Ye=[`gram`,`kilogram`,`liter`,`milliliter`],Xe=[`essential`,`important`,`optional`];function Ze(e){return e&&e.charAt(0).toUpperCase()+e.slice(1)}var Qe=o`
    :host {
      display: block;
      height: 100%;
      color: var(--hpu-text);
      background: var(--hpu-surface);
      font-family: var(--hpu-font);
    }
    .page {
      height: 100%;
      overflow: auto;
      box-sizing: border-box;
    }
    /* The logo keeps its proportions: a fixed height, the width follows, and when the
       header is too narrow the image shrinks inside its box instead of being squeezed. */
    .brand-logo {
      display: block;
      height: 40px;
      width: auto;
      max-width: 100%;
      object-fit: contain;
      object-position: left center;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .household-switcher {
      display: flex;
      margin-bottom: 12px;
    }
    .household-select {
      flex: 0 1 20rem;
      min-width: 0;
    }
    /* In the header, right after the logo: small, never taller than the header, and it is
       the first thing to shrink (the long name is cut with an ellipsis, the full name is in
       its tooltip) so the buttons on the right stay where they are. */
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .brand .brand-logo {
      flex: 0 1 auto;
      min-width: 3rem;
    }
    .household-switcher.compact {
      display: flex;
      flex: 1 4 14rem;
      min-width: 6rem;
      max-width: 16rem;
      margin: 0;
      font-weight: normal;
      white-space: normal;
    }
    .household-switcher.compact .household-select {
      flex: 1 1 auto;
    }
    .more {
      position: relative;
      flex-shrink: 0;
    }
    .more-menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      z-index: 20;
      display: flex;
      flex-direction: column;
      min-width: 12rem;
      padding: 4px;
      border: 1px solid var(--hpu-border);
      border-radius: 12px;
      background: var(--hpu-surface-raised);
      box-shadow: var(--hpu-shadow-2);
    }
    .more-item {
      padding: 10px 12px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--hpu-text);
      text-align: left;
      cursor: pointer;
    }
    .more-item:hover,
    .more-item:focus-visible {
      background: var(--hpu-hover);
      outline: none;
    }
    .more-item[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    h2 {
      margin: 0 0 12px;
      font-size: 1.3rem;
      font-weight: 500;
    }
    .stats {
      --hpu-grid-min: 11rem;
      margin-bottom: 16px;
    }
    .completeness-overall {
      font-size: 1.1rem;
    }
    .completeness-category {
      margin-top: 12px;
    }
    .inventory {
      background: var(--hpu-surface-raised);
      border-radius: var(--hpu-radius-lg);
      border: 1px solid var(--hpu-border);
      box-shadow: var(--hpu-surface-shadow);
      padding: 16px;
      box-sizing: border-box;
    }
    .toolbar {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .toolbar-row {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 10px;
    }
    .filter-bar {
      flex: 1 1 auto;
      min-width: 0;
    }
    .sort {
      flex: 0 0 auto;
      max-width: 10.5rem;
    }
    .inventory-meta {
      display: flex;
      justify-content: flex-end;
    }
    .item-count {
      font-size: 0.8rem;
      color: var(--hpu-text-muted);
    }
    select,
    input,
    button {
      font: inherit;
    }
    select,
    input {
      padding: 8px 10px;
      border-radius: var(--hpu-radius-lg);
      border: 1px solid var(--hpu-border);
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
    }
    .inventory-table {
      display: block;
    }
    .empty {
      text-align: center;
      color: var(--hpu-text-muted);
      padding: 28px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .empty-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .error {
      color: var(--hpu-danger-text);
      font-size: 0.9rem;
      margin-bottom: 10px;
    }
    .row2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .row3 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
    }
    .field-hint {
      color: var(--hpu-text-muted);
      font-size: 0.75rem;
      margin-top: 4px;
      line-height: 1.35;
    }
    .template-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .template-item {
      display: block;
    }
    .template-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .template-ignored {
      margin-top: 4px;
    }
    .template-ignored-row .template-item {
      color: var(--secondary-text-color);
    }
    .template-select-all {
      font-weight: 500;
      padding-bottom: 6px;
      margin-bottom: 2px;
    }
    ready-home-wizard,
    .pending-notice {
      display: block;
      margin-top: 12px;
    }
    .field-end {
      display: flex;
      gap: 6px;
    }
    @media (max-width: 720px) {
      .header-actions {
        gap: 4px;
      }
      .brand-logo {
        height: 36px;
      }
      /* Full width on a phone, where it is the first thing under the header. */
      .household-select {
        flex: 1 1 100%;
      }
      /* Three cards per row on a phone (needs 360px); the cards turn compact by themselves. */
      .stats {
        --hpu-grid-min: 6.5rem;
        margin-bottom: 12px;
      }
      /* Search and Filters on one line; the sort select gets its own, so nothing is cut off. */
      .toolbar-row {
        flex-wrap: wrap;
      }
      .filter-bar {
        flex: 1 1 100%;
      }
      .sort {
        flex: 1 1 100%;
        max-width: none;
      }
      .row2,
      .row3 {
        grid-template-columns: 1fr;
      }
    }
    /* Narrower than 360px the grid falls back to two per row: an odd card out spans the row. */
    @media (max-width: 359px) {
      .stats > hpu-stat-card:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }
`,$e={attribute:!0,type:String,converter:ie,reflect:!1,hasChanged:ae},et=(e=$e,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function C(e){return(t,n)=>typeof n==`object`?et(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function w(e){return C({...e,state:!0,attribute:!1})}var tt=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function nt(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return tt(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return tt(n,r,{get(){return a(this)}})}}var rt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},it=e=>(...t)=>({_$litDirective$:e,values:t}),at=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},{I:ot}=ze,st=e=>e,ct=e=>e.strings===void 0,lt=()=>document.createComment(``),ut=(e,t,n)=>{let r=e._$AA.parentNode,i=t===void 0?e._$AB:t._$AA;if(n===void 0)n=new ot(r.insertBefore(lt(),i),r.insertBefore(lt(),i),e,e.options);else{let t=n._$AB.nextSibling,a=n._$AM,o=a!==e;if(o){let t;n._$AQ?.(e),n._$AM=e,n._$AP!==void 0&&(t=e._$AU)!==a._$AU&&n._$AP(t)}if(t!==i||o){let e=n._$AA;for(;e!==t;){let t=st(e).nextSibling;st(r).insertBefore(e,i),e=t}}}return n},dt=(e,t,n=e)=>(e._$AI(t,n),e),ft={},pt=(e,t=ft)=>e._$AH=t,mt=e=>e._$AH,ht=e=>{e._$AR(),e._$AA.remove()},gt=it(class extends at{constructor(){super(...arguments),this.key=x}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(pt(e),this.key=t),n}}),T=[`primary`,`gray`,`success`,`warning`,`danger`,`info`],_t=[`xs`,`sm`,`md`,`lg`,`xl`],vt={xs:[24,8,12,14],sm:[32,12,13,16],md:[40,16,14,20],lg:[48,20,16,24],xl:[56,24,18,28]},yt={danger:`var(--error-color, #db4437)`,warning:`var(--warning-color, #ffa600)`,success:`var(--success-color, #43a047)`,info:`var(--info-color, #039be5)`};function bt(e,t){return`
  --hpu-${e}: ${t};
  --hpu-${e}-tint: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tint), var(--hpu-surface-raised));
  --hpu-${e}-border: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tint-border), var(--hpu-surface-raised));
  --hpu-${e}-text: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tone-text), var(--hpu-text));
  --hpu-${e}-solid: var(--hpu-${e});
  --hpu-${e}-on: var(--hpu-surface-raised);`}function xt(e=`:root, :host, .hpu-root`){let t=e.split(`,`).map(e=>`${e.trim()}[data-theme='dark']`).join(`, `),n=Object.entries(vt).map(([e,[t,n,r,i]])=>`
  --hpu-size-${e}-height: ${t}px;
  --hpu-size-${e}-padding: ${n}px;
  --hpu-size-${e}-font: ${r}px;
  --hpu-size-${e}-icon: ${i}px;`).join(``);return`
${e} {
  --_hpu-tint: 12%;
  --_hpu-tint-border: 40%;
  --_hpu-tone-text: 45%;
  /* Tone text keeps the tone's hue and chroma and only moves its lightness: at most this in light
     themes, at least this in dark ones. The defaults meet 4.5:1 on the surface and on tone tints
     for every supported theme. Moving it toward the middle (above 0.5 here, below 0.8 in dark)
     is more colorful but can drop below 4.5:1 for small text. */
  --hpu-tone-text-lightness: 0.5;

  /* Surface and text */
  --hpu-surface: var(--primary-background-color, #fafafa);
  --hpu-surface-raised: var(--card-background-color, #ffffff);
  /* Fallbacks derive from the surface and text, so a dark theme that omits these stays dark. */
  --hpu-surface-sunken: var(
    --secondary-background-color,
    color-mix(in srgb, var(--hpu-text) 9%, var(--hpu-surface))
  );
  --hpu-border: var(
    --divider-color,
    color-mix(in srgb, var(--hpu-text) 14%, var(--hpu-surface-raised))
  );
  --hpu-border-strong: color-mix(in srgb, var(--hpu-text) 50%, var(--hpu-surface-raised));
  --hpu-text: var(--primary-text-color, #212121);
  /* Nudged toward the primary text so muted text keeps AA contrast on sunken surfaces. */
  --hpu-text-muted: color-mix(in srgb, var(--secondary-text-color, #727272) 80%, var(--hpu-text));

  /* Accent. On-accent picks black or white from the accent's lightness so text stays legible. */
  --hpu-accent: var(--primary-color, #03a9f4);
  --hpu-on-accent: var(--text-primary-color, #ffffff);

  /* Status and gray tones */${[bt(`primary`,`var(--hpu-accent)`),bt(`gray`,`var(--hpu-text-muted)`),...Object.entries(yt).map(([e,t])=>bt(e,t))].join(``)}

  /* Interaction states */
  --hpu-hover: color-mix(in srgb, var(--hpu-text) 6%, transparent);
  --hpu-pressed: color-mix(in srgb, var(--hpu-text) 12%, transparent);
  --hpu-selected: color-mix(in srgb, var(--hpu-accent) 14%, transparent);

  /* Container surfaces (cards, sections, tables): border and shadow are one look decision. */
  --hpu-surface-border: 1px solid var(--hpu-border);
  --hpu-surface-shadow: none;

  /* Shape */
  --hpu-radius-sm: 4px;
  --hpu-radius-md: 8px;
  --hpu-radius-lg: 12px;
  --hpu-radius-pill: 999px;

  /* Spacing: 4px base, 8px rhythm */
  --hpu-space-1: 4px;
  --hpu-space-2: 8px;
  --hpu-space-3: 12px;
  --hpu-space-4: 16px;
  --hpu-space-5: 24px;
  --hpu-space-6: 32px;
  --hpu-space-7: 48px;
  --hpu-space-8: 64px;

  /* Type: font comes from HA, scale is ours */
  --hpu-font: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
  --hpu-text-xs: 12px;
  --hpu-text-sm: 14px;
  --hpu-text-md: 16px;
  --hpu-text-lg: 20px;
  --hpu-text-xl: 28px;
  --hpu-weight-regular: 400;
  --hpu-weight-medium: 500;
  --hpu-weight-bold: 600;
  --hpu-leading-tight: 1.25;
  --hpu-leading-normal: 1.5;

  /* Elevation (flat-leaning) */
  --hpu-shadow-1: 0 1px 2px color-mix(in srgb, var(--hpu-text) 12%, transparent);
  --hpu-shadow-2: 0 4px 12px color-mix(in srgb, var(--hpu-text) 16%, transparent);

  /* Motion */
  --hpu-duration-fast: 100ms;
  --hpu-duration: 180ms;
  --hpu-ease: cubic-bezier(0.2, 0, 0, 1);

  /* Focus and touch */
  --hpu-focus-color: color-mix(in srgb, var(--hpu-accent) 60%, var(--hpu-text));
  --hpu-focus-ring: 2px solid var(--hpu-focus-color);
  --hpu-touch-target: 44px;

  /* Size scale (md is the default) */${n}

  /* Page width */
  --hpu-width-md: 768px;
  --hpu-width-lg: 1024px;
  --hpu-width-xl: 1280px;
  --hpu-width-full: 100%;
}

@supports (color: oklch(from red l c h)) {
  ${e} {
    /* Text on the exact accent: white on dark accents, a dark shade of the accent on light ones. */
    --hpu-on-accent: oklch(from var(--hpu-accent) calc(0.99 - 0.74 * clamp(0, (l - 0.56) * 1000, 1)) calc(c * 0.6 * clamp(0, (l - 0.56) * 1000, 1)) h);${T.map(e=>`
    /* Solid fill: dark tones and light tones keep their color; mid-tones, where neither white
       nor dark text reads well, are deepened to lightness 0.48 for white text. */
    --hpu-${e}-solid: oklch(from var(--hpu-${e}) calc(clamp(0, (l - 0.77) * 1000, 1) * l + (1 - clamp(0, (l - 0.77) * 1000, 1)) * min(l, 0.48)) c h);
    /* On a dark solid: near white. On a light solid: a dark shade of the same hue (not black). */
    --hpu-${e}-on: oklch(from var(--hpu-${e}-solid) calc(0.99 - 0.74 * clamp(0, (l - 0.7) * 1000, 1)) calc(c * 0.6 * clamp(0, (l - 0.7) * 1000, 1)) h);`).join(``)}${T.map(e=>`
    /* Tone text: the tone itself, darkened (lightened in dark mode) only as far as contrast
       needs. A mix with the text color would also grey it out. */
    --hpu-${e}-text: oklch(from var(--hpu-${e}) min(l, var(--hpu-tone-text-lightness)) c h);`).join(``)}
  }
  ${t} {${T.map(e=>`
    --hpu-${e}-text: oklch(from var(--hpu-${e}) max(l, var(--hpu-tone-text-lightness)) c h);`).join(``)}
  }
}

${t} {
  --_hpu-tint: 22%;
  --_hpu-tint-border: 50%;
  --hpu-tone-text-lightness: 0.8;
}

@media (prefers-reduced-motion: reduce) {
  ${e} {
    --hpu-duration-fast: 0ms;
    --hpu-duration: 0ms;
  }
}
`}var St=xt();function Ct(){let e=typeof CSS<`u`&&CSS.supports(`color`,`oklch(from red l c h)`),t={"--_hpu-tint":`22%`,"--_hpu-tint-border":`50%`,"--hpu-tone-text-lightness":`0.8`};for(let n of T)t[`--hpu-${n}-tint`]=`color-mix(in srgb, var(--hpu-${n}) 22%, var(--hpu-surface-raised))`,t[`--hpu-${n}-border`]=`color-mix(in srgb, var(--hpu-${n}) 50%, var(--hpu-surface-raised))`,t[`--hpu-${n}-text`]=e?`oklch(from var(--hpu-${n}) max(l, 0.8) c h)`:`color-mix(in srgb, var(--hpu-${n}) 45%, var(--hpu-text))`;return t}function wt(e=document){let t=new CSSStyleSheet;return t.replaceSync(St),e.adoptedStyleSheets=[...e.adoptedStyleSheets,t],t}var E=a(`
  :host {
    --_c: var(--hpu-primary);
    --_solid: var(--hpu-primary-solid);
    --_on: var(--hpu-primary-on);
    --_tint: var(--hpu-primary-tint);
    --_border: var(--hpu-primary-border);
    --_text: var(--hpu-primary-text);
  }
  ${T.map(e=>`:host([tone='${e}']) {
    --_c: var(--hpu-${e});
    --_solid: var(--hpu-${e}-solid);
    --_on: var(--hpu-${e}-on);
    --_tint: var(--hpu-${e}-tint);
    --_border: var(--hpu-${e}-border);
    --_text: var(--hpu-${e}-text);
  }`).join(`
`)}
`),D=a(`
  :host {
    --_h: var(--hpu-size-md-height);
    --_pad: var(--hpu-size-md-padding);
    --_font: var(--hpu-size-md-font);
    --_icon: var(--hpu-size-md-icon);
  }
  ${_t.map(e=>`:host([size='${e}']) {
    --_h: var(--hpu-size-${e}-height);
    --_pad: var(--hpu-size-${e}-padding);
    --_font: var(--hpu-size-${e}-font);
    --_icon: var(--hpu-size-${e}-icon);
  }`).join(`
`)}
`),Tt=o`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  .control {
    position: relative;
    font-family: var(--hpu-font);
  }
  .control:focus-visible {
    outline: var(--hpu-focus-ring);
    outline-offset: 2px;
  }
  /*
   * xs and sm stay visually small but get a 44px hit area (both directions) on touch devices.
   * It is centered on the control by its start corner and translated back (mirrored in
   * right-to-left); the extra 2px makes up for a 1px border, as the box starts at the padding edge.
   */
  @media (pointer: coarse) {
    .control::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      inline-size: max(calc(100% + 2px), var(--hpu-touch-target));
      block-size: max(calc(100% + 2px), var(--hpu-touch-target));
      translate: -50% -50%;
    }
    :host(:dir(rtl)) .control::after {
      translate: 50% -50%;
    }
  }
  @media (forced-colors: active) {
    .control:focus-visible {
      outline: 2px solid Highlight;
    }
  }
`;o`
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;var Et=`0.9.0`,Dt=e=>e.split(`.`)[0],Ot=new Set;function kt(e,t,n=Et){let r=customElements.get(e);if(!r){Object.defineProperty(t,"libVersion",{value:n}),customElements.define(e,t);return}let i=r.libVersion??`unknown`;Dt(i)!==Dt(n)&&!Ot.has(`${i}>${n}`)&&(Ot.add(`${i}>${n}`),console.warn(`ha-panel-ui ${n} found version ${i} already registered (<${e}>). The older copy is used by both panels. Align the versions to avoid surprises.`))}var O=e=>t=>{kt(e,t)};function k(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var At=class extends S{constructor(...e){super(...e),this.tone=`gray`,this.size=`md`}static{this.styles=[E,D,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        display: inline-flex;
        align-items: center;
        gap: var(--hpu-space-1);
        padding-inline: calc(var(--_pad) * 0.75);
        padding-block: 2px;
        min-block-size: calc(var(--_h) * 0.6);
        font: var(--hpu-weight-medium) var(--_font) / var(--hpu-leading-tight) var(--hpu-font);
        color: var(--_text);
        background: var(--_tint);
        border: 1px solid var(--_border);
        border-radius: var(--hpu-radius-pill);
        max-inline-size: 100%;
        box-sizing: border-box;
      }
      slot[name='icon']::slotted(*) {
        inline-size: var(--_icon);
        block-size: var(--_icon);
      }
    `]}render(){return y`<slot name="icon"></slot><slot></slot>`}};k([C({reflect:!0})],At.prototype,`tone`,void 0),k([C({reflect:!0})],At.prototype,`size`,void 0),At=k([O(`hpu-badge`)],At);var jt={"common.close":`Close`,"common.cancel":`Cancel`,"common.confirm":`Confirm`,"common.save":`Save`,"common.delete":`Delete`,"common.reset":`Reset`,"common.loading":`Loading`,"common.search":`Search`,"common.clear":`Clear`,"common.dismiss":`Dismiss`,"common.undo":`Undo`,"common.more":`More actions`,"common.required":`Required`,"table.empty":`Nothing to show`,"table.sort_ascending":`Sorted ascending`,"table.sort_descending":`Sorted descending`,"table.page_of":`{from}–{to} of {total}`,"table.previous":`Previous page`,"table.next":`Next page`,"table.sort_by":`Sort by`,"table.select_row":`Select row`,"table.select_all":`Select all rows`,"filter.title":`Filters`,"filter.apply":`Apply filters`,"filter.advanced":`More filters`,"filter.active_count":`{count} active`,"filter.no_results":`No results match your filters`,"page.menu":`Open menu`,"toast.region":`Notifications`,"select.no_results":`No results`,"select.search":`Start typing to search`,"select.loading":`Loading options`,"select.clear":`Clear selection`,"select.remove":`Remove {label}`,"connection.lost":`Connection to Home Assistant lost`,"connection.reconnecting":`Reconnecting to Home Assistant`},Mt={"common.close":`Sluiten`,"common.cancel":`Annuleren`,"common.confirm":`Bevestigen`,"common.save":`Opslaan`,"common.delete":`Verwijderen`,"common.reset":`Herstellen`,"common.loading":`Laden`,"common.search":`Zoeken`,"common.clear":`Wissen`,"common.dismiss":`Negeren`,"common.undo":`Ongedaan maken`,"common.more":`Meer acties`,"common.required":`Verplicht`,"table.empty":`Niets om te tonen`,"table.sort_ascending":`Oplopend gesorteerd`,"table.sort_descending":`Aflopend gesorteerd`,"table.page_of":`{from}–{to} van {total}`,"table.previous":`Vorige pagina`,"table.next":`Volgende pagina`,"table.sort_by":`Sorteren op`,"table.select_row":`Rij selecteren`,"table.select_all":`Alle rijen selecteren`,"filter.title":`Filters`,"filter.apply":`Filters toepassen`,"filter.advanced":`Meer filters`,"filter.active_count":`{count} actief`,"filter.no_results":`Geen resultaten voor deze filters`,"page.menu":`Menu openen`,"toast.region":`Meldingen`,"select.no_results":`Geen resultaten`,"select.search":`Typ om te zoeken`,"select.loading":`Opties laden`,"select.clear":`Selectie wissen`,"select.remove":`{label} verwijderen`,"connection.lost":`Verbinding met Home Assistant verbroken`,"connection.reconnecting":`Opnieuw verbinden met Home Assistant`};function Nt(e,t){return t?e.replace(/\{(\w+)\}/g,(e,n)=>n in t?String(t[n]):e):e}function Pt(e,t){let n=t.fallback??`en`;return(r,i)=>{let a=t.language(),o=[a,a.split(`-`)[0]??a,n];for(let n of o){let a=t.overrides?.[n]?.[r]??e[n]?.[r];if(a!==void 0)return Nt(a,i)}return r}}function Ft(e,t){return Pt({en:jt,nl:Mt,...t?.tables},{language:e,overrides:t?.overrides})}var It=``,Lt,Rt;function zt(e={}){e.language!==void 0&&(It=e.language),Lt=e,Rt=void 0}function A(e,t){return Rt??=Ft(()=>It||document.documentElement.lang||navigator.language||`en`,Lt),Rt(e,t)}var Bt=class extends S{constructor(...e){super(...e),this.tone=`primary`,this.size=`md`,this.label=``}static{this.styles=[E,D,o`
      :host {
        display: inline-flex;
        inline-size: var(--_icon);
        block-size: var(--_icon);
        color: var(--_text);
      }
      svg {
        inline-size: 100%;
        block-size: 100%;
        animation: spin 0.9s linear infinite;
      }
      circle {
        fill: none;
        stroke: currentColor;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-dasharray: 40 100;
      }
      /* Essential progress feedback: slowed rather than removed under reduced motion. */
      @media (prefers-reduced-motion: reduce) {
        svg {
          animation-duration: 2.4s;
        }
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `]}render(){return y`<svg viewBox="0 0 24 24" role="img" aria-label=${this.label||A(`common.loading`)}>
      <circle cx="12" cy="12" r="9"></circle>
    </svg>`}};k([C({reflect:!0})],Bt.prototype,`tone`,void 0),k([C({reflect:!0})],Bt.prototype,`size`,void 0),k([C()],Bt.prototype,`label`,void 0),Bt=k([O(`hpu-spinner`)],Bt);var j=e=>e??x,M=class extends S{constructor(...e){super(...e),this.#e=this.attachInternals(),this.variant=`filled`,this.tone=`primary`,this.size=`md`,this.loading=!1,this.disabled=!1,this.type=`button`}static{this.shadowRootOptions={...S.shadowRootOptions,delegatesFocus:!0}}static{this.formAssociated=!0}#e;static{this.styles=[E,D,Tt,o`
      :host {
        display: inline-flex;
      }
      :host([hidden]) {
        display: none;
      }
      .control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--hpu-space-2);
        min-block-size: var(--_h);
        padding-inline: var(--_pad);
        font-size: var(--_font);
        font-weight: var(--hpu-weight-medium);
        line-height: var(--hpu-leading-tight);
        border: 1px solid transparent;
        border-radius: var(--hpu-radius-md);
        background: transparent;
        color: var(--_text);
        cursor: pointer;
        transition:
          background-color var(--hpu-duration-fast) var(--hpu-ease),
          border-color var(--hpu-duration-fast) var(--hpu-ease);
      }
      .control::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: transparent;
        pointer-events: none;
        transition: background-color var(--hpu-duration-fast) var(--hpu-ease);
      }
      .control:hover:not(:disabled)::before {
        background: var(--hpu-hover);
      }
      .control:active:not(:disabled)::before {
        background: var(--hpu-pressed);
      }
      :host([variant='filled']) .control {
        background: var(--_solid);
        color: var(--_on);
      }
      :host([variant='tonal']) .control {
        background: var(--_tint);
        color: var(--_text);
      }
      :host([variant='outlined']) .control {
        border-color: var(--_border);
      }
      .control:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      :host([loading]) .control {
        cursor: progress;
      }
      .label,
      ::slotted(*) {
        position: relative;
      }
      .content {
        display: inline-flex;
        align-items: center;
        gap: var(--hpu-space-2);
      }
      :host([loading]) .content {
        visibility: hidden;
      }
      hpu-spinner {
        position: absolute;
        inset: 0;
        margin: auto;
        --_icon: var(--_font);
        color: inherit;
      }
      slot[name='icon']::slotted(*) {
        inline-size: var(--_icon);
        block-size: var(--_icon);
      }
    `]}render(){let e=this.disabled||this.loading;return y`<button
      class="control"
      part="control"
      type="button"
      ?disabled=${this.disabled}
      aria-disabled=${e?`true`:x}
      aria-busy=${this.loading?`true`:x}
      aria-expanded=${j(this.expanded)}
      aria-haspopup=${j(this.haspopup)}
      @click=${this.#t}
    >
      <span class="content"><slot name="icon"></slot><slot></slot></span>
      ${this.loading?y`<hpu-spinner tone=${this.tone}></hpu-spinner>`:x}
    </button>`}#t(e){this.disabled||this.loading?(e.stopImmediatePropagation(),e.preventDefault()):(this.dispatchEvent(new CustomEvent(`hpu-click`,{bubbles:!0,composed:!0})),this.type===`submit`?this.#e.form?.requestSubmit():this.type===`reset`&&this.#e.form?.reset())}};k([C()],M.prototype,`expanded`,void 0),k([C()],M.prototype,`haspopup`,void 0),k([C({reflect:!0})],M.prototype,`variant`,void 0),k([C({reflect:!0})],M.prototype,`tone`,void 0),k([C({reflect:!0})],M.prototype,`size`,void 0),k([C({type:Boolean,reflect:!0})],M.prototype,`loading`,void 0),k([C({type:Boolean,reflect:!0})],M.prototype,`disabled`,void 0),k([C()],M.prototype,`type`,void 0),M=k([O(`hpu-button`)],M);var Vt=new Map,Ht=class extends S{constructor(...e){super(...e),this.path=``,this.name=``,this.label=``,this.size=`md`,this.mirrorRtl=!1}static{this.styles=[D,o`
      :host {
        display: inline-flex;
        inline-size: var(--_icon);
        block-size: var(--_icon);
        flex: none;
        color: inherit;
      }
      svg {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      :host([mirror-rtl]:dir(rtl)) svg {
        transform: scaleX(-1);
      }
    `]}render(){let e=this.path||Vt.get(this.name)||``;return y`<svg
      viewBox="0 0 24 24"
      role=${this.label?`img`:x}
      aria-label=${this.label||x}
      aria-hidden=${this.label?x:`true`}
    >
      <path d=${e}></path>
    </svg>`}};k([C()],Ht.prototype,`path`,void 0),k([C()],Ht.prototype,`name`,void 0),k([C()],Ht.prototype,`label`,void 0),k([C({reflect:!0})],Ht.prototype,`size`,void 0),k([C({type:Boolean,attribute:`mirror-rtl`,reflect:!0})],Ht.prototype,`mirrorRtl`,void 0),Ht=k([O(`hpu-icon`)],Ht);var Ut=`M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z`,Wt=`M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,Gt=`M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z`,Kt=`M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z`,qt=`M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z`,Jt=`M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z`,Yt=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,Xt=`M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z`,Zt=`M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z`,Qt=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`,$t=`M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z`,en=`M6,13H18V11H6M3,6V8H21V6M10,18H14V16H10V18Z`,tn=`M13,9H11V7H13M13,17H11V11H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,nn=`M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z`,rn=`M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z`,an=`M19,13H5V11H19V13Z`,on=`M9,3L5,7H8V14H10V7H13M16,17V10H14V17H11L15,21L19,17H16Z`,sn=`M22.11 21.46L2.39 1.73L1.11 3L3.22 5.11C3.08 5.38 3 5.68 3 6V18C3 19.11 3.9 20 5 20H18.11L20.84 22.73L22.11 21.46M10.11 12H5V8H6.11L10.11 12M11 18H5V14H11V18M13 18V14.89L16.11 18H13M13 9.8L7.2 4H19C20.11 4 21 4.89 21 6V17.8L19 15.8V14H17.2L15.2 12H19V8H13V9.8Z`,cn=0,N=class extends S{constructor(...e){super(...e),this.internals=this.attachInternals(),this.uid=`hpu-toggle-${cn++}`,this.checked=!1,this.disabled=!1,this.required=!1,this.compact=!1,this.name=``,this.value=`on`,this.label=``,this.hint=``,this.error=``}static{this.formAssociated=!0}get input(){return this.renderRoot.querySelector(`input`)}extraInputProps(){return{}}render(){let e=`${this.uid}-hint`,t=`${this.uid}-error`,n=[this.hint?e:``,this.error?t:``].filter(Boolean).join(` `)||void 0,r=`${this.uid}-label`,i=`${this.uid}-text`;return y`
      ${this.label?y`<span class="field-label" id=${r}
              >${this.label}${this.required?y`<span class="required" aria-hidden="true">*</span>`:x}</span
            >`:x}
      <label class="row">
        <input
          type="checkbox"
          role=${j(this.role_)}
          .checked=${this.checked}
          .indeterminate=${this.extraInputProps().indeterminate??!1}
          ?disabled=${this.disabled}
          ?required=${this.required}
          aria-labelledby=${this.label?`${r} ${i}`:x}
          aria-invalid=${this.error?`true`:x}
          aria-describedby=${j(n)}
          @change=${this.onChange}
        />
        ${this.renderVisual()}
        <span class="text" id=${i}
          ><slot></slot>${this.required&&!this.label?y`<span class="required" aria-hidden="true">*</span>`:x}</span
        >
      </label>
      ${this.hint?y`<p class="hint" id=${e}>${this.hint}</p>`:x}
      ${this.error?y`<p class="error" id=${t} role="alert">
              <hpu-icon .path=${Wt} size="xs"></hpu-icon>${this.error}
            </p>`:x}
    `}onChange(e){this.checked=e.target.checked,this.afterChange(),this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:{checked:this.checked},bubbles:!0,composed:!0}))}afterChange(){}updated(){this.internals.setFormValue(this.checked?this.value:null);let e=this.input??void 0;this.error?this.internals.setValidity({customError:!0},this.error,e):this.required&&!this.checked&&!this.disabled?this.internals.setValidity({valueMissing:!0},A(`common.required`),e):this.internals.setValidity({})}get validity(){return this.internals.validity}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.internals.checkValidity()}reportValidity(){return this.internals.reportValidity()}focus(e){this.input?.focus(e)}formDisabledCallback(e){this.disabled=e}formResetCallback(){this.checked=this.hasAttribute(`checked`)}};k([C({type:Boolean,reflect:!0})],N.prototype,`checked`,void 0),k([C({type:Boolean,reflect:!0})],N.prototype,`disabled`,void 0),k([C({type:Boolean,reflect:!0})],N.prototype,`required`,void 0),k([C({type:Boolean,reflect:!0})],N.prototype,`compact`,void 0),k([C()],N.prototype,`name`,void 0),k([C()],N.prototype,`value`,void 0),k([C()],N.prototype,`label`,void 0),k([C()],N.prototype,`hint`,void 0),k([C()],N.prototype,`error`,void 0);var ln=o`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  :host {
    --_line: calc(var(--hpu-text-md) * var(--hpu-leading-normal));
    --_gap: var(--hpu-space-3);
    display: inline-block;
    vertical-align: top;
    max-inline-size: 100%;
    font-family: var(--hpu-font);
    color: var(--hpu-text);
  }
  :host([hidden]) {
    display: none;
  }
  .row {
    position: relative;
    display: inline-flex;
    align-items: flex-start;
    gap: var(--_gap);
    max-inline-size: 100%;
    /* 44px touch row for a single line of text. */
    padding-block: calc((var(--hpu-touch-target) - var(--_line)) / 2);
    font-size: var(--hpu-text-md);
    line-height: var(--hpu-leading-normal);
    cursor: pointer;
  }
  :host([compact]) .row {
    padding-block: 0;
    font-size: var(--hpu-text-sm);
    --_line: calc(var(--hpu-text-sm) * var(--hpu-leading-normal));
  }
  /* Compact toggles stay small to look at but keep a 44px hit area on touch devices. */
  @media (pointer: coarse) {
    :host([compact]) .row::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      inset-block: calc((var(--_line) - var(--hpu-touch-target)) / 2);
    }
  }
  :host([disabled]) .row {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .visual {
    flex: none;
    /* Centre the control on the first line of text. */
    margin-block: calc((var(--_line) - var(--_visual-h)) / 2);
  }
  .field-label {
    display: block;
    margin-block-end: var(--hpu-space-1);
    font-size: var(--hpu-text-sm);
    font-weight: var(--hpu-weight-medium);
  }
  .text {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  input {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: 0;
    opacity: 0;
  }
  input:focus-visible + .visual {
    outline: var(--hpu-focus-ring);
    outline-offset: 2px;
  }
  .hint,
  .error {
    margin: 0;
    margin-inline-start: calc(var(--_visual-w) + var(--_gap));
    font-size: var(--hpu-text-xs);
  }
  .hint {
    color: var(--hpu-text-muted);
  }
  .error {
    display: flex;
    align-items: center;
    gap: var(--hpu-space-1);
    color: var(--hpu-danger-text);
  }
  .required {
    margin-inline-start: 2px;
    color: var(--hpu-danger-text);
  }
`,un=class extends N{constructor(...e){super(...e),this.indeterminate=!1}static{this.styles=[ln,o`
      :host {
        --_visual-w: 20px;
        --_visual-h: 20px;
      }
      .visual {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_visual-w);
        block-size: var(--_visual-h);
        border: 2px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-sm);
        background: var(--hpu-surface-raised);
        color: var(--hpu-on-accent);
      }
      .visual hpu-icon {
        --_icon: 16px;
        visibility: hidden;
      }
      input:checked + .visual,
      input:indeterminate + .visual {
        background: var(--hpu-accent);
        border-color: var(--hpu-focus-color);
      }
      input:checked + .visual hpu-icon,
      input:indeterminate + .visual hpu-icon {
        visibility: visible;
      }
    `]}extraInputProps(){return{indeterminate:this.indeterminate}}afterChange(){this.indeterminate=!1}renderVisual(){return y`<span class="visual"
      ><hpu-icon .path=${this.indeterminate?an:qt}></hpu-icon
    ></span>`}};k([C({type:Boolean,reflect:!0})],un.prototype,`indeterminate`,void 0),un=k([O(`hpu-checkbox`)],un);function P(e){if(typeof e==`string`&&e)return e;if(e instanceof Error&&e.message)return e.message;if(e&&typeof e==`object`){let t=e.message;if(typeof t==`string`&&t)return t;let n=e.code;if(typeof n==`string`&&n)return n}return`Unknown error`}function dn(e,t,n,r,i=6){if(r<=0||n<=0)return{start:0,end:0,before:0,after:0};let a=Math.floor(Math.max(0,e)/n),o=Math.ceil(Math.max(0,t)/n),s=Math.min(r-1,Math.max(0,a-i)),c=Math.min(r,a+o+i);return{start:s,end:c,before:s*n,after:(r-c)*n}}var F=class extends S{constructor(...e){super(...e),this.path=``,this.name=``,this.label=``,this.variant=`text`,this.tone=`gray`,this.size=`md`,this.disabled=!1,this.mirrorRtl=!1}static{this.shadowRootOptions={...S.shadowRootOptions,delegatesFocus:!0}}static{this.styles=[E,D,Tt,o`
      :host {
        display: inline-flex;
      }
      .control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_h);
        block-size: var(--_h);
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--hpu-radius-md);
        background: transparent;
        color: var(--_text);
        cursor: pointer;
      }
      .control::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
      }
      .control:hover:not(:disabled)::before {
        background: var(--hpu-hover);
      }
      .control:active:not(:disabled)::before {
        background: var(--hpu-pressed);
      }
      :host([variant='filled']) .control {
        background: var(--_solid);
        color: var(--_on);
      }
      :host([variant='tonal']) .control {
        background: var(--_tint);
      }
      :host([variant='outlined']) .control {
        border-color: var(--_border);
      }
      .control:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `]}firstUpdated(){this.label||console.warn("hpu-icon-button: `label` is required for icon-only controls")}render(){return y`<button
      class="control"
      part="control"
      type="button"
      aria-label=${this.label||x}
      title=${this.label||x}
      aria-expanded=${j(this.expanded)}
      aria-haspopup=${j(this.haspopup)}
      ?disabled=${this.disabled}
      @click=${this.#e}
    >
      <hpu-icon
        .path=${this.path}
        .name=${this.name}
        ?mirror-rtl=${this.mirrorRtl}
        size=${this.size}
      ></hpu-icon>
    </button>`}#e(e){if(this.disabled)return e.stopImmediatePropagation();this.dispatchEvent(new CustomEvent(`hpu-click`,{bubbles:!0,composed:!0}))}};k([C()],F.prototype,`expanded`,void 0),k([C()],F.prototype,`haspopup`,void 0),k([C()],F.prototype,`path`,void 0),k([C()],F.prototype,`name`,void 0),k([C()],F.prototype,`label`,void 0),k([C({reflect:!0})],F.prototype,`variant`,void 0),k([C({reflect:!0})],F.prototype,`tone`,void 0),k([C({reflect:!0})],F.prototype,`size`,void 0),k([C({type:Boolean,reflect:!0})],F.prototype,`disabled`,void 0),k([C({type:Boolean,attribute:`mirror-rtl`})],F.prototype,`mirrorRtl`,void 0),F=k([O(`hpu-icon-button`)],F);function fn(e,t,n={}){let r=n.gap??4,i=n.margin??8,a=()=>{let a=e.getBoundingClientRect(),o=document.documentElement.clientWidth,s=document.documentElement.clientHeight,c=getComputedStyle(e).direction===`rtl`;Object.assign(t.style,{position:`fixed`,inset:`auto`,margin:`0`,minInlineSize:n.matchWidth?`${a.width}px`:``,maxBlockSize:``});let l=t.getBoundingClientRect(),u=s-a.bottom-r-i,d=a.top-r-i,f=l.height>u&&d>u,p=Math.max(f?d:u,80);t.style.maxBlockSize=`${p}px`;let m=Math.min(l.height,p),ee=f?a.top-r-m:a.bottom+r,h=n.align===`end`===c?a.left:a.right-l.width;h=Math.min(Math.max(h,i),Math.max(i,o-l.width-i)),t.style.top=`${Math.round(ee)}px`,t.style.left=`${Math.round(h)}px`};a();let o=()=>a();window.addEventListener(`resize`,o),window.addEventListener(`scroll`,o,!0);let s=new ResizeObserver(o);return s.observe(e),()=>{s.disconnect(),window.removeEventListener(`resize`,o),window.removeEventListener(`scroll`,o,!0)}}var pn=0,mn=class extends S{constructor(...e){super(...e),this.items=[],this.label=``,this.align=`end`,this.open=!1,this.#e=`hpu-menu-${pn++}`,this.#r=e=>{e.composedPath().includes(this)||this.#u(!1)}}#e;#t;static{this.styles=o`
    :host {
      /* Long unbroken text wraps instead of overflowing the component. */
      overflow-wrap: anywhere;
      display: inline-block;
      font-family: var(--hpu-font);
    }
    .popup {
      box-sizing: border-box;
      min-inline-size: 180px;
      padding: var(--hpu-space-1);
      overflow: auto;
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      box-shadow: var(--hpu-shadow-2);
      font-size: var(--hpu-text-sm);
    }
    .item {
      display: flex;
      align-items: center;
      gap: var(--hpu-space-2);
      inline-size: 100%;
      min-block-size: 36px;
      padding: var(--hpu-space-1) var(--hpu-space-3);
      border: 0;
      border-radius: var(--hpu-radius-sm);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .item:hover:not(:disabled),
    .item:focus-visible {
      background: var(--hpu-hover);
      outline: none;
    }
    .item:focus-visible {
      box-shadow: inset 0 0 0 2px var(--hpu-focus-color);
    }
    .item:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .item.danger {
      color: var(--hpu-danger-text);
    }
    hr {
      margin: var(--hpu-space-1) 0;
      border: 0;
      border-block-start: 1px solid var(--hpu-border);
    }
  `}render(){let e=this.label||A(`common.more`);return y`
      <span class="trigger" @click=${this.#s} @keydown=${this.#c}>
        <slot name="trigger" @slotchange=${()=>this.requestUpdate()}>
          <hpu-icon-button .path=${$t} .label=${e}></hpu-icon-button>
        </slot>
      </span>
      <div
        class="popup"
        popover="manual"
        role="menu"
        id="${this.#e}-popup"
        aria-label=${e}
        @keydown=${this.#l}
      >
        ${this.items.map(e=>y`${e.divider?y`<hr role="separator" />`:x}<button
                class="item ${e.tone===`danger`?`danger`:``}"
                role="menuitem"
                type="button"
                tabindex="-1"
                ?disabled=${e.disabled}
                @click=${()=>this.#d(e)}
              >
                ${e.icon?y`<hpu-icon .path=${e.icon} size="sm"></hpu-icon>`:x}${e.label}
              </button>`)}
      </div>
    `}get#n(){return this.renderRoot.querySelector(`slot[name="trigger"]`)?.assignedElements({flatten:!0})[0]??this.renderRoot.querySelector(`hpu-icon-button`)}#r;updated(e){let t=this.#n;if(t){let e=this.open?`true`:`false`;if(`expanded`in t){let n=t;n.expanded=e,n.haspopup=`menu`}else t.setAttribute(`aria-haspopup`,`menu`),t.setAttribute(`aria-expanded`,e)}if(e.has(`open`)){if(this.open&&t){this.popup.showPopover(),document.addEventListener(`pointerdown`,this.#r,!0);let e=t.updateComplete;Promise.resolve(e).then(()=>{this.open&&(this.#t?.(),this.#t=fn(t,this.popup,{align:this.align}))})}else!this.open&&this.popup.matches(`:popover-open`)&&this.#i()}}#i(){this.#t?.(),this.#t=void 0,document.removeEventListener(`pointerdown`,this.#r,!0);try{this.popup?.hidePopover()}catch{}}disconnectedCallback(){super.disconnectedCallback(),this.#i()}get#a(){return[...this.renderRoot.querySelectorAll(`.item:not(:disabled)`)]}async#o(e){this.open||(this.open=!0,await this.updateComplete);let t=this.#a;(e===`first`?t[0]:t[t.length-1])?.focus()}#s(e){e.composedPath().includes(this.#n)&&(this.open?this.#u(!0):this.#o(`first`))}#c(e){e.key===`ArrowDown`||e.key===`ArrowUp`?(e.preventDefault(),this.#o(e.key===`ArrowDown`?`first`:`last`)):e.key===`Escape`&&this.open&&(e.preventDefault(),e.stopPropagation(),this.#u(!0))}#l(e){let t=this.#a,n=t.indexOf(this.shadowRoot?.activeElement??null);switch(e.key){case`ArrowDown`:e.preventDefault(),t[(n+1)%t.length]?.focus();break;case`ArrowUp`:e.preventDefault(),t[(n-1+t.length)%t.length]?.focus();break;case`Home`:e.preventDefault(),t[0]?.focus();break;case`End`:e.preventDefault(),t[t.length-1]?.focus();break;case`Escape`:e.preventDefault(),e.stopPropagation(),this.#u(!0);break;case`Tab`:this.#u(!1)}}#u(e){this.open&&(this.open=!1,e&&this.#n?.focus())}#d(e){e.disabled||(this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{id:e.id},bubbles:!0,composed:!0})),this.#u(!0))}};k([C({attribute:!1})],mn.prototype,`items`,void 0),k([C()],mn.prototype,`label`,void 0),k([C({reflect:!0})],mn.prototype,`align`,void 0),k([C({type:Boolean,reflect:!0})],mn.prototype,`open`,void 0),k([nt(`.popup`)],mn.prototype,`popup`,void 0),mn=k([O(`hpu-menu`)],mn);var hn=0,I=class extends S{constructor(...e){super(...e),this.internals=this.attachInternals(),this.uid=`hpu-field-${hn++}`,this.label=``,this.hint=``,this.error=``,this.name=``,this.value=``,this.placeholder=``,this.hideLabel=!1,this.required=!1,this.disabled=!1,this.readonly=!1,this.size=`md`}static{this.formAssociated=!0}static{this.styles=[D,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        display: block;
        font-family: var(--hpu-font);
        color: var(--hpu-text);
      }
      :host([hidden]) {
        display: none;
      }
      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }
      .label {
        display: block;
        margin-block-end: var(--hpu-space-1);
        font-size: var(--hpu-text-sm);
        font-weight: var(--hpu-weight-medium);
        /* Explicit so the label height is the same on every platform: forms offset toggles by it. */
        line-height: var(--hpu-leading-tight);
      }
      .label.vh {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .required {
        margin-inline-start: 2px;
        color: var(--hpu-danger-text);
      }
      .control {
        display: block;
        inline-size: 100%;
        /* Never wider than the field, whatever the native control's own minimum (iOS dates). */
        min-inline-size: 0;
        min-block-size: var(--_h);
        padding-inline: var(--_pad);
        background: var(--hpu-surface-raised);
        color: var(--hpu-text);
        border: 1px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-md);
        font: var(--hpu-weight-regular) var(--_font) / var(--hpu-leading-normal) var(--hpu-font);
      }
      .control::placeholder {
        color: var(--hpu-text-muted);
      }
      .control:focus-visible {
        outline: var(--hpu-focus-ring);
        outline-offset: 1px;
      }
      .control:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      :host([readonly]) .control {
        background: var(--hpu-surface-sunken);
      }
      .control[aria-invalid='true'] {
        border-color: var(--hpu-danger-text);
      }
      .hint,
      .error {
        margin: var(--hpu-space-1) 0 0;
        font-size: var(--hpu-text-xs);
      }
      .hint {
        color: var(--hpu-text-muted);
      }
      .error {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-1);
        color: var(--hpu-danger-text);
      }
    `]}get control(){return this.renderRoot.querySelector(`.control`)}render(){let e=`${this.uid}-hint`,t=`${this.uid}-error`,n=[this.hint?e:``,this.error?t:``].filter(Boolean).join(` `)||void 0;return y`
      ${this.label?y`<label class=${this.hideLabel?`label vh`:`label`} for=${this.uid}
              >${this.label}${this.required?y`<span class="required" aria-hidden="true">*</span>`:x}</label
            >`:x}
      ${this.renderControl({id:this.uid,describedBy:n})}
      ${this.hint?y`<p class="hint" id=${e}>${this.hint}</p>`:x}
      ${this.error?y`<p class="error" id=${t} role="alert">
              <hpu-icon .path=${Wt} size="xs"></hpu-icon>${this.error}
            </p>`:x}
    `}onInput(e){this.value=e.target.value,this.dispatchEvent(new CustomEvent(`hpu-input`,{detail:{value:this.value},bubbles:!0,composed:!0}))}onChange(e){this.value=e.target.value,this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:{value:this.value},bubbles:!0,composed:!0}))}get validity(){return this.internals.validity}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.internals.checkValidity()}reportValidity(){return this.internals.reportValidity()}focus(e){this.control?.focus(e)}updated(e){this.internals.setFormValue(this.value);let t=this.control??void 0;this.error?this.internals.setValidity({customError:!0},this.error,t):this.required&&!this.value&&!this.disabled?this.internals.setValidity({valueMissing:!0},A(`common.required`),t):this.internals.setValidity({})}formDisabledCallback(e){this.disabled=e}formResetCallback(){this.value=this.getAttribute(`value`)??``}};k([C()],I.prototype,`label`,void 0),k([C()],I.prototype,`hint`,void 0),k([C()],I.prototype,`error`,void 0),k([C()],I.prototype,`name`,void 0),k([C()],I.prototype,`value`,void 0),k([C()],I.prototype,`placeholder`,void 0),k([C({type:Boolean,attribute:`hide-label`})],I.prototype,`hideLabel`,void 0),k([C({type:Boolean,reflect:!0})],I.prototype,`required`,void 0),k([C({type:Boolean,reflect:!0})],I.prototype,`disabled`,void 0),k([C({type:Boolean,reflect:!0})],I.prototype,`readonly`,void 0),k([C({reflect:!0})],I.prototype,`size`,void 0);var gn=it(class extends at{constructor(e){if(super(e),e.type!==rt.PROPERTY&&e.type!==rt.ATTRIBUTE&&e.type!==rt.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ct(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===b||t===x)return t;let n=e.element,r=e.name;if(e.type===rt.PROPERTY){if(t===n[r])return b}else if(e.type===rt.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return b}else if(e.type===rt.ATTRIBUTE&&n.getAttribute(r)===t+``)return b;return pt(e),t}}),L=class extends I{constructor(...e){super(...e),this.options=[],this.values=[],this.multiple=!1,this.searchable=!1,this.searchMode=`list`,this.clearable=!1,this.native=!1,this.allowCustom=!1,this.open=!1,this.search=``,this.active=-1,this.loading=!1,this.#e=new Map,this.#n=0,this.#i=``,this.#v=e=>{e.composedPath().includes(this)||this.#_()},this.#O=!1}#e;#t;#n;#r;#i;#a;static{this.styles=[...I.styles,o`
      .box {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-1);
        min-block-size: var(--_h);
        padding: 2px var(--_pad);
        background: var(--hpu-surface-raised);
        border: 1px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-md);
        font: var(--hpu-weight-regular) var(--_font) / var(--hpu-leading-normal) var(--hpu-font);
        cursor: pointer;
      }
      .box:focus-within {
        outline: var(--hpu-focus-ring);
        outline-offset: 1px;
      }
      .box.invalid {
        border-color: var(--hpu-danger-text);
      }
      :host([disabled]) .box {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .content {
        display: flex;
        flex: 1;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--hpu-space-1);
        min-inline-size: 0;
      }
      .end {
        display: flex;
        flex: none;
        align-items: center;
        gap: var(--hpu-space-1);
      }
      .inner {
        flex: 1 1 4rem;
        min-inline-size: 3rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        outline: none;
        cursor: inherit;
        text-overflow: ellipsis;
      }
      .inner::placeholder,
      .search::placeholder {
        color: var(--hpu-text-muted);
      }
      .search {
        position: sticky;
        inset-block-start: calc(-1 * var(--hpu-space-1));
        z-index: 1;
        box-sizing: border-box;
        display: block;
        inline-size: 100%;
        min-block-size: 36px;
        margin-block-end: var(--hpu-space-1);
        padding: var(--hpu-space-1) var(--hpu-space-3);
        background: var(--hpu-surface-raised);
        color: inherit;
        border: 1px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-sm);
        font: inherit;
      }
      .search:focus-visible {
        outline: var(--hpu-focus-ring);
        outline-offset: -1px;
      }
      .tag {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding-inline: var(--hpu-space-2) 2px;
        background: var(--hpu-surface-sunken);
        border-radius: var(--hpu-radius-pill);
        font-size: var(--hpu-text-xs);
      }
      .chevron {
        flex: none;
        color: var(--hpu-text-muted);
        transition: transform var(--hpu-duration-fast) var(--hpu-ease);
      }
      .box.open .chevron {
        transform: rotate(180deg);
      }
      .popup {
        box-sizing: border-box;
        max-inline-size: calc(100vw - 16px);
        padding: var(--hpu-space-1);
        overflow: auto;
        background: var(--hpu-surface-raised);
        color: var(--hpu-text);
        border: 1px solid var(--hpu-border);
        border-radius: var(--hpu-radius-md);
        box-shadow: var(--hpu-shadow-2);
        font-family: var(--hpu-font);
        font-size: var(--_font);
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .group-label {
        padding: var(--hpu-space-2) var(--hpu-space-3) var(--hpu-space-1);
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-xs);
        font-weight: var(--hpu-weight-bold);
      }
      .option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--hpu-space-2);
        min-block-size: 36px;
        padding: var(--hpu-space-1) var(--hpu-space-3);
        border-radius: var(--hpu-radius-sm);
        cursor: pointer;
      }
      .option.active {
        background: var(--hpu-hover);
      }
      .option[aria-selected='true'] {
        font-weight: var(--hpu-weight-medium);
        background: var(--hpu-selected);
      }
      .option[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .empty {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-2);
        padding: var(--hpu-space-3);
        color: var(--hpu-text-muted);
      }
      .native-wrap {
        position: relative;
        display: block;
      }
      .native-chevron {
        position: absolute;
        inset-block: 0;
        inset-inline-end: var(--hpu-space-3);
        margin-block: auto;
        color: var(--hpu-text-muted);
        pointer-events: none;
      }
      .native {
        appearance: none;
        inline-size: 100%;
        min-block-size: var(--_h);
        /* Room for the chevron drawn above, instead of the browser's arrow hugging the edge. */
        padding-inline: var(--_pad) calc(var(--_pad) + var(--hpu-space-5));
        background: var(--hpu-surface-raised);
        color: var(--hpu-text);
        border: 1px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-md);
        font: inherit;
      }
      .native:focus-visible {
        outline: var(--hpu-focus-ring);
        outline-offset: 1px;
      }
    `]}get control(){return this.renderRoot.querySelector(`.inner, .native`)}get#o(){return this.searchable||!!this.loadOptions}get#s(){return this.#o&&this.searchMode===`list`&&!this.allowCustom}get#c(){return this.#o&&!this.#s}get#l(){return this.loadOptions?this.loaded??[]:this.options}get#u(){let e=this.search.trim().toLowerCase();return this.loadOptions||!this.#o||!e?this.#l:this.#l.filter(t=>t.label.toLowerCase().includes(e))}get#d(){return this.multiple?this.values:this.value?[this.value]:[]}#f(e){return this.#e.get(e)??(this.allowCustom?e:``)}willUpdate(e){if(e.has(`options`)||e.has(`loaded`))for(let e of this.#l)this.#e.set(e.value,e.label)}renderControl({id:e,describedBy:t}){return this.native?this.#p(e,t):this.#m(e,t)}#p(e,t){return y`<span class="native-wrap"
      ><select
        class="native"
        id=${e}
        name=${this.name||x}
        ?required=${this.required}
        ?disabled=${this.disabled}
        aria-invalid=${this.error?`true`:`false`}
        aria-describedby=${j(t)}
        @input=${this.onInput}
        @change=${this.onChange}
      >
        ${this.placeholder?y`<option value="" ?selected=${!this.value}>${this.placeholder}</option>`:x}
        ${this.options.map(e=>y`<option
              value=${e.value}
              ?disabled=${e.disabled}
              ?selected=${e.value===this.value}
            >
              ${e.label}
            </option>`)}</select
      ><hpu-icon class="native-chevron" .path=${Yt} aria-hidden="true"></hpu-icon
    ></span>`}#m(e,t){let n=this.#d,r=`${this.uid}-list`,i=this.#u,a=this.open&&this.active>=0?`${this.uid}-opt-${this.active}`:void 0,o=this.#s,s=this.clearable&&!this.disabled&&!this.readonly&&n.length>0,c=!this.multiple,l=this.open&&this.#c,u=l?this.search:c&&n[0]?this.#f(n[0]):``,d=c&&l&&n[0]?this.#f(n[0]):n.length?``:this.placeholder;return y`
      <div
        class="box ${this.error?`invalid`:``} ${this.open?`open`:``}"
        part="control"
        @pointerdown=${this.#b}
        @click=${this.#x}
      >
        <div class="content">
          ${this.multiple?this.values.map(e=>y`<span class="tag"
                      >${this.#f(e)}<hpu-icon-button
                        .path=${Qt}
                        .label=${A(`select.remove`,{label:this.#f(e)})}
                        size="xs"
                        ?disabled=${this.disabled}
                        @hpu-click=${()=>this.#F(e)}
                      ></hpu-icon-button
                    ></span>`):x}
          <input
            class="inner"
            id=${e}
            role="combobox"
            autocomplete="off"
            aria-haspopup="listbox"
            aria-expanded=${this.open?`true`:`false`}
            aria-controls=${r}
            aria-autocomplete=${this.#c?`list`:`none`}
            aria-activedescendant=${j(o?void 0:a)}
            aria-invalid=${this.error?`true`:`false`}
            aria-required=${this.required?`true`:x}
            aria-describedby=${j(t)}
            .value=${u}
            placeholder=${d||x}
            ?readonly=${!this.#c||this.readonly}
            ?disabled=${this.disabled}
            @keydown=${this.#w}
            @input=${this.#E}
            @blur=${this.#A}
          />
        </div>
        <div class="end">
          ${s?y`<hpu-icon-button
                  .path=${Qt}
                  .label=${A(`select.clear`)}
                  size="xs"
                  @hpu-click=${this.#I}
                ></hpu-icon-button>`:x}
          <hpu-icon class="chevron" .path=${Yt} aria-hidden="true"></hpu-icon>
        </div>
      </div>
      <div
        class="popup"
        popover="manual"
        @pointerdown=${e=>{e.target!==this.searchBox&&e.preventDefault(),this.#k()}}
        @mousedown=${e=>{e.target!==this.searchBox&&e.preventDefault()}}
      >
        ${o&&this.open?y`<input
                class="search"
                type="text"
                role="combobox"
                autocomplete="off"
                aria-expanded="true"
                aria-controls=${r}
                aria-autocomplete="list"
                aria-activedescendant=${j(a)}
                aria-label=${A(`select.search`)}
                placeholder=${A(`select.search`)}
                .value=${gn(this.search)}
                @keydown=${this.#w}
                @input=${this.#E}
                @blur=${this.#j}
              />`:x}
        <ul
          role="listbox"
          id=${r}
          aria-multiselectable=${this.multiple?`true`:x}
          aria-label=${this.label||x}
        >
          ${this.#h(i)}
        </ul>
        ${this.loading?y`<div class="empty" role="status">
                <hpu-spinner size="sm"></hpu-spinner>${A(`select.loading`)}
              </div>`:i.length?x:y`<div class="empty" role="status">${A(`select.no_results`)}</div>`}
      </div>
    `}#h(e){let t=new Set(this.#d),n=(e,n)=>y`<li
        class="option ${n===this.active?`active`:``}"
        role="option"
        id="${this.uid}-opt-${n}"
        aria-selected=${t.has(e.value)?`true`:`false`}
        aria-disabled=${e.disabled?`true`:x}
        @click=${()=>this.#N(e)}
        @pointermove=${()=>!e.disabled&&(this.active=n)}
      >
        <span>${e.label}</span>
        ${t.has(e.value)?y`<hpu-icon .path=${qt} size="sm"></hpu-icon>`:x}
      </li>`,r=[],i=0;for(;i<e.length;){let t=e[i].group;if(!t){r.push(n(e[i],i)),i++;continue}let a=i,o=[];for(;i<e.length&&e[i].group===t;)o.push(n(e[i],i)),i++;let s=`${this.uid}-group-${a}`;r.push(y`<li role="presentation">
          <div class="group-label" id=${s}>${t}</div>
          <ul role="group" aria-labelledby=${s}>
            ${o}
          </ul>
        </li>`)}return r}#g(){if(this.disabled||this.readonly||this.native||this.open)return;this.search=``,this.open=!0;let e=this.#u.findIndex(e=>this.#d.includes(e.value));this.active=e>=0?e:this.#S(-1,1),this.loadOptions&&this.#M(``)}#_(){this.open&&(this.open=!1,this.active=-1,this.search=``,clearTimeout(this.#r),this.#n++,this.loading=!1)}#v;updated(e){if(super.updated(e),this.multiple&&!this.native){if(this.name){let e=new FormData;for(let t of this.values)e.append(this.name,t);this.internals.setFormValue(e)}let e=this.control??void 0;this.error?this.internals.setValidity({customError:!0},this.error,e):this.required&&!this.values.length&&!this.disabled?this.internals.setValidity({valueMissing:!0},A(`common.required`),e):this.internals.setValidity({})}e.has(`open`)&&this.open&&this.active<0&&(this.active=this.#S(-1,1));let t=this.popup;if(t){if(this.open){t.matches(`:popover-open`)||(t.showPopover(),document.addEventListener(`pointerdown`,this.#v,!0)),e.has(`open`)&&this.#s&&this.searchBox?.focus(),this.#t?.();let n=this.renderRoot.querySelector(`.box`);this.#t=fn(n,t,{matchWidth:!0}),this.renderRoot.querySelector(`#${this.uid}-opt-${this.active}`)?.scrollIntoView({block:`nearest`})}else t.matches(`:popover-open`)&&this.#y()}}#y(){this.#t?.(),this.#t=void 0,document.removeEventListener(`pointerdown`,this.#v,!0);try{this.popup?.hidePopover()}catch{}}disconnectedCallback(){super.disconnectedCallback(),this.#y(),clearTimeout(this.#r),clearTimeout(this.#a)}#b(e){let t=e.target;t===this.control||t.closest(`hpu-icon-button`)||e.preventDefault()}#x(e){if(this.disabled||e.target.closest(`hpu-icon-button`))return;let t=this.control;this.open&&this.#s?(this.#_(),t?.focus()):(t?.focus(),this.open&&!this.#c||this.open&&e.target.closest(`.chevron`)?this.#_():this.#g())}#S(e,t){let n=this.#u;for(let r=e+t;r>=0&&r<n.length;r+=t)if(!n[r].disabled)return r;return e>=0&&e<n.length&&!n[e].disabled?e:-1}#C(e){this.active=this.#S(this.active,e)}#w(e){if(this.disabled||this.readonly)return;let t=this.open;switch(e.key){case`ArrowDown`:case`ArrowUp`:e.preventDefault(),t?this.#C(e.key===`ArrowDown`?1:-1):this.#g();break;case`Home`:case`End`:if(t&&!this.#o){e.preventDefault();let t=this.#u.length;this.active=e.key===`Home`?this.#S(-1,1):this.#S(t,-1)}break;case`Enter`:if(t){e.preventDefault();let t=this.#u[this.active];t?this.#N(t):this.allowCustom&&this.search.trim()?this.#P():this.#_()}else this.#c||(e.preventDefault(),this.#g());break;case` `:if(!this.#c&&e.target!==this.searchBox){e.preventDefault();let n=this.#u[this.active];t&&n?this.#N(n):t?this.#_():this.#g()}break;case`Escape`:t&&(e.preventDefault(),e.stopPropagation(),this.#_(),this.#s&&this.control?.focus());break;case`Tab`:t&&this.#_();break;case`Backspace`:this.multiple&&e.target===this.control&&!this.search&&this.values.length&&this.#F(this.values[this.values.length-1]);break;default:this.#s&&e.target===this.control&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey?(e.preventDefault(),this.#g(),this.#D(e.key)):this.#o||e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.#T(e.key)}}#T(e){clearTimeout(this.#a),this.#i+=e.toLowerCase(),this.#a=setTimeout(()=>this.#i=``,500),this.open||this.#g();let t=this.#u,n=e=>t.findIndex((t,n)=>n>=e&&!t.disabled&&t.label.toLowerCase().startsWith(this.#i)),r=n(this.#i.length>1?Math.max(this.active,0):this.active+1);this.active=r>=0?r:n(0)>=0?n(0):this.active}#E(e){if(!this.#o)return;let t=e.target.value;this.open||this.#g(),this.#D(t)}#D(e){this.search=e,this.active=this.#S(-1,1),this.dispatchEvent(new CustomEvent(`hpu-search`,{detail:{search:this.search},bubbles:!0,composed:!0})),this.loadOptions&&(clearTimeout(this.#r),this.#r=setTimeout(()=>void this.#M(this.search),250))}#O;#k(){this.#O=!0;let e=()=>{document.removeEventListener(`pointerup`,e,!0),document.removeEventListener(`pointercancel`,e,!0),setTimeout(()=>{this.#O=!1,this.open&&(this.#s?this.searchBox:this.control)?.focus()},0)};document.addEventListener(`pointerup`,e,!0),document.addEventListener(`pointercancel`,e,!0)}#A(e){this.#O||this.#s&&e.relatedTarget===this.searchBox||(this.allowCustom&&this.open&&this.search.trim()?this.#P():this.#_())}#j(e){e.relatedTarget===this.control||this.#O||this.#_()}async#M(e){let t=++this.#n;this.loading=!0;try{let n=await this.loadOptions(e);t===this.#n&&(this.loaded=n)}catch{t===this.#n&&(this.loaded=[])}finally{t===this.#n&&(this.loading=!1,this.open&&(this.active=this.#S(-1,1)))}}#N(e){e.disabled||(this.#e.set(e.value,e.label),this.multiple?(this.values=this.values.includes(e.value)?this.values.filter(t=>t!==e.value):[...this.values,e.value],this.search=``,this.#L(),(this.#s?this.searchBox:this.control)?.focus()):(this.value=e.value,this.#_(),this.#s&&this.control?.focus(),this.#L()))}#P(){let e=this.search.trim();this.multiple?this.values.includes(e)||(this.values=[...this.values,e]):this.value=e,this.search=``,this.#_(),this.#L()}#F(e){this.values=this.values.filter(t=>t!==e),this.#L(),this.control?.focus()}#I(){this.multiple?this.values=[]:this.value=``,this.#L(),this.control?.focus()}#L(){let e=this.multiple?{values:this.values}:{value:this.value};this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:e,bubbles:!0,composed:!0}))}formResetCallback(){super.formResetCallback(),this.values=[]}};k([C({attribute:!1})],L.prototype,`options`,void 0),k([C({attribute:!1})],L.prototype,`values`,void 0),k([C({type:Boolean,reflect:!0})],L.prototype,`multiple`,void 0),k([C({type:Boolean,reflect:!0})],L.prototype,`searchable`,void 0),k([C({attribute:`search-mode`,reflect:!0})],L.prototype,`searchMode`,void 0),k([C({type:Boolean,reflect:!0})],L.prototype,`clearable`,void 0),k([C({type:Boolean,reflect:!0})],L.prototype,`native`,void 0),k([C({type:Boolean,attribute:`allow-custom`})],L.prototype,`allowCustom`,void 0),k([C({attribute:!1})],L.prototype,`loadOptions`,void 0),k([C({type:Boolean,reflect:!0})],L.prototype,`open`,void 0),k([w()],L.prototype,`search`,void 0),k([w()],L.prototype,`active`,void 0),k([w()],L.prototype,`loading`,void 0),k([w()],L.prototype,`loaded`,void 0),k([nt(`.popup`)],L.prototype,`popup`,void 0),k([nt(`.search`)],L.prototype,`searchBox`,void 0),L=k([O(`hpu-select`)],L);var _n=class extends S{constructor(...e){super(...e),this.shape=`text`,this.width=``,this.height=``,this.lines=1}static{this.styles=o`
    :host {
      display: block;
    }
    .bone {
      background: linear-gradient(
        90deg,
        var(--hpu-surface-sunken) 25%,
        color-mix(in srgb, var(--hpu-surface-sunken) 60%, var(--hpu-surface-raised)) 50%,
        var(--hpu-surface-sunken) 75%
      );
      background-size: 200% 100%;
      border-radius: var(--hpu-radius-sm);
      animation: shimmer 1.4s linear infinite;
    }
    .bone + .bone {
      margin-block-start: var(--hpu-space-2);
    }
    :host([shape='circle']) .bone {
      border-radius: var(--hpu-radius-pill);
    }
    @media (prefers-reduced-motion: reduce) {
      .bone {
        animation: none;
      }
    }
    @keyframes shimmer {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
  `}render(){let e=this.shape===`text`?Math.max(1,this.lines):1,t=this.height||(this.shape===`text`?`1em`:this.shape===`circle`?`40px`:`80px`),n=this.width||(this.shape===`circle`?`40px`:`100%`);return y`<div aria-hidden="true">
      ${Array.from({length:e},(r,i)=>{let a=this.shape===`text`&&e>1&&i===e-1?`60%`:n;return y`<div class="bone" style="block-size:${t};inline-size:${a}"></div>`})}
    </div>`}};k([C({reflect:!0})],_n.prototype,`shape`,void 0),k([C()],_n.prototype,`width`,void 0),k([C()],_n.prototype,`height`,void 0),k([C({type:Number})],_n.prototype,`lines`,void 0),_n=k([O(`hpu-skeleton`)],_n);var vn=class extends S{constructor(...e){super(...e),this.icon=``,this.heading=``,this.description=``}static{this.styles=o`
    :host {
      /* Long unbroken text wraps instead of overflowing the component. */
      overflow-wrap: anywhere;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--hpu-space-3);
      padding: var(--hpu-space-7) var(--hpu-space-4);
      text-align: center;
      color: var(--hpu-text);
      font-family: var(--hpu-font);
    }
    hpu-icon {
      --_icon: 48px;
      color: var(--hpu-text-muted);
    }
    .heading {
      margin: 0;
      font-size: var(--hpu-text-lg);
      font-weight: var(--hpu-weight-bold);
    }
    .description {
      margin: 0;
      max-inline-size: 40ch;
      color: var(--hpu-text-muted);
      font-size: var(--hpu-text-sm);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--hpu-space-2);
    }
  `}render(){return y`
      ${this.icon?y`<hpu-icon .path=${this.icon}></hpu-icon>`:x}
      <p class="heading">${this.heading}</p>
      ${this.description?y`<p class="description">${this.description}</p>`:x}
      <div class="actions"><slot name="actions"></slot></div>
    `}};k([C()],vn.prototype,`icon`,void 0),k([C()],vn.prototype,`heading`,void 0),k([C()],vn.prototype,`description`,void 0),vn=k([O(`hpu-empty-state`)],vn);var yn={primary:tn,gray:tn,info:tn,success:Jt,warning:Ut,danger:Wt},R=class extends S{constructor(...e){super(...e),this.tone=`info`,this.hasActions=!1,this.size=`md`,this.heading=``,this.icon=``,this.iconTone=``,this.noIcon=!1,this.dismissible=!1}static{this.styles=[E,D,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .callout {
        display: flex;
        align-items: flex-start;
        gap: var(--hpu-space-3);
        padding: var(--hpu-space-3) var(--hpu-space-4);
        border: 1px solid var(--_border);
        border-radius: var(--hpu-radius-md);
        background: var(--_tint);
        color: var(--hpu-text);
        font: var(--hpu-weight-regular) var(--_font) / var(--hpu-leading-normal) var(--hpu-font);
      }
      .icon {
        display: inline-flex;
        color: var(--hpu-callout-icon, var(--_icon-c, var(--_text)));
        margin-block-start: 1px;
      }
      .body {
        flex: 1;
        min-inline-size: 0;
      }
      .heading {
        margin: 0 0 var(--hpu-space-1);
        color: var(--_text);
        font-weight: var(--hpu-weight-bold);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--hpu-space-2);
        margin-block-start: var(--hpu-space-2);
      }
      .actions:not(.filled) {
        display: none;
      }
    `]}render(){let e=this.tone===`danger`||this.tone===`warning`,t=T.includes(this.iconTone)?this.iconTone:``;return y`<div class="callout" role=${e?`alert`:`status`}>
      ${this.noIcon?x:y`<span
              class="icon"
              style=${t?`--_icon-c:var(--hpu-${t}-text)`:``}
            >
              <slot name="icon"
                ><hpu-icon
                  .path=${this.icon||yn[this.tone]}
                  size=${this.size}
                ></hpu-icon
              ></slot>
            </span>`}
      <div class="body">
        ${this.heading?y`<p class="heading">${this.heading}</p>`:x}
        <slot></slot>
        <div class="actions ${this.hasActions?`filled`:``}">
          <slot
            name="actions"
            @slotchange=${e=>this.hasActions=e.target.assignedNodes().some(e=>e.nodeType===Node.ELEMENT_NODE||!!e.textContent?.trim())}
          ></slot>
        </div>
      </div>
      ${this.dismissible?y`<hpu-icon-button
              .path=${Qt}
              .label=${A(`common.dismiss`)}
              size="sm"
              @hpu-click=${this.#e}
            ></hpu-icon-button>`:x}
    </div>`}#e(){let e=new CustomEvent(`hpu-dismiss`,{bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(e)&&(this.hidden=!0)}};k([C({reflect:!0})],R.prototype,`tone`,void 0),k([w()],R.prototype,`hasActions`,void 0),k([C({reflect:!0})],R.prototype,`size`,void 0),k([C()],R.prototype,`heading`,void 0),k([C()],R.prototype,`icon`,void 0),k([C({attribute:`icon-tone`})],R.prototype,`iconTone`,void 0),k([C({type:Boolean,attribute:`no-icon`,reflect:!0})],R.prototype,`noIcon`,void 0),k([C({type:Boolean})],R.prototype,`dismissible`,void 0),R=k([O(`hpu-callout`)],R);var bn=(e,t,n)=>{let r=new Map;for(let i=t;i<=n;i++)r.set(e[i],i);return r},xn=it(class extends at{constructor(e){if(super(e),e.type!==rt.CHILD)throw Error(`repeat() can only be used in text expressions`)}dt(e,t,n){let r;n===void 0?n=t:t!==void 0&&(r=t);let i=[],a=[],o=0;for(let t of e)i[o]=r?r(t,o):o,a[o]=n(t,o),o++;return{values:a,keys:i}}render(e,t,n){return this.dt(e,t,n).values}update(e,[t,n,r]){let i=mt(e),{values:a,keys:o}=this.dt(t,n,r);if(!Array.isArray(i))return this.ut=o,a;let s=this.ut??=[],c=[],l,u,d=0,f=i.length-1,p=0,m=a.length-1;for(;d<=f&&p<=m;)if(i[d]===null)d++;else if(i[f]===null)f--;else if(s[d]===o[p])c[p]=dt(i[d],a[p]),d++,p++;else if(s[f]===o[m])c[m]=dt(i[f],a[m]),f--,m--;else if(s[d]===o[m])c[m]=dt(i[d],a[m]),ut(e,c[m+1],i[d]),d++,m--;else if(s[f]===o[p])c[p]=dt(i[f],a[p]),ut(e,i[d],i[f]),f--,p++;else if(l===void 0&&(l=bn(o,p,m),u=bn(s,d,f)),l.has(s[d])){if(l.has(s[f])){let t=u.get(o[p]),n=t===void 0?null:i[t];if(n===null){let t=ut(e,i[d]);dt(t,a[p]),c[p]=t}else c[p]=dt(n,a[p]),ut(e,i[d],n),i[t]=null;p++}else ht(i[f]),f--}else ht(i[d]),d++;for(;p<=m;){let t=ut(e,c[m+1]);dt(t,a[p]),c[p++]=t}for(;d<=f;){let e=i[d++];e!==null&&ht(e)}return this.ut=o,pt(e,c),b}}),Sn=(e,t)=>e[t],Cn=new Intl.Collator(void 0,{numeric:!0,sensitivity:`base`}),wn=(e,t)=>e==null||e===``?t==null||t===``?0:1:t==null||t===``?-1:typeof e==`number`&&typeof t==`number`?e-t:Cn.compare(String(e),String(t)),z=class extends S{constructor(...e){super(...e),this.columns=[],this.rows=[],this.footer=[],this.label=``,this.rowKey=`id`,this.manualSort=!1,this.selectable=!1,this.selected=[],this.loading=!1,this.rowsClickable=!1,this.emptyHeading=``,this.emptyDescription=``,this.emptyCell=``,this.query={},this.pageSize=50,this.virtual=!1,this.rowHeight=48,this.maxHeight=`32rem`,this.loaded=[],this.total=0,this.page=0,this.busy=!1,this.failure=``,this.scrollPos=0,this.viewport=0,this.narrow=!1,this.#e=0}#e;#t;#n;static{this.styles=o`
    :host {
      display: block;
      container-type: inline-size;
      font-family: var(--hpu-font);
      color: var(--hpu-text);
    }
    :host([hidden]) {
      display: none;
    }
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    .wrap {
      background: var(--hpu-surface-raised);
      border: var(--hpu-surface-border);
      box-shadow: var(--hpu-surface-shadow);
      border-radius: var(--hpu-radius-lg);
      overflow: hidden;
    }
    .table {
      display: table;
      inline-size: 100%;
      border-collapse: collapse;
      font-size: var(--hpu-text-sm);
    }
    .head,
    .body {
      display: table-row-group;
    }
    .tr {
      display: table-row;
    }
    .th,
    .td {
      display: table-cell;
      padding: var(--hpu-space-2) var(--hpu-space-3);
      border-block-end: 1px solid var(--hpu-border);
      vertical-align: middle;
      text-align: start;
    }
    .body .tr:last-child .td {
      border-block-end: 0;
    }
    .th {
      background: var(--hpu-surface-sunken);
      color: var(--hpu-text-muted);
      font-size: var(--hpu-text-xs);
      font-weight: var(--hpu-weight-medium);
      white-space: nowrap;
    }
    .td[data-nowrap] {
      white-space: nowrap;
    }
    .th[data-align='end'],
    .td[data-align='end'] {
      text-align: end;
    }
    .th[data-align='center'],
    .td[data-align='center'] {
      text-align: center;
    }
    .sort-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--hpu-space-1);
      min-block-size: var(--hpu-touch-target);
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .sort-btn:focus-visible,
    .pick:focus-within {
      outline: var(--hpu-focus-ring);
      outline-offset: 2px;
    }
    .th[aria-sort='ascending'] .sort-btn,
    .th[aria-sort='descending'] .sort-btn {
      color: var(--hpu-text);
    }
    .sort-icon {
      opacity: 0.5;
    }
    [aria-sort='ascending'] .sort-icon,
    [aria-sort='descending'] .sort-icon {
      opacity: 1;
    }
    .tr[data-selected] .td {
      background: var(--hpu-primary-tint);
    }
    .tr[data-clickable] {
      cursor: pointer;
    }
    .tr[data-clickable]:hover .td {
      background: var(--hpu-hover);
    }
    .pick {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: var(--hpu-touch-target);
      min-block-size: var(--hpu-touch-target);
    }
    .pick input {
      inline-size: 18px;
      block-size: 18px;
      margin: 0;
      accent-color: var(--hpu-primary-solid);
    }
    .narrow-cell {
      inline-size: 1%;
      white-space: nowrap;
    }
    .sortbar {
      display: none;
      align-items: end;
      gap: var(--hpu-space-2);
      padding: var(--hpu-space-3);
      border-block-end: 1px solid var(--hpu-border);
    }
    .sortbar hpu-select {
      flex: 1;
    }
    .label {
      display: none;
      color: var(--hpu-text-muted);
      font-size: var(--hpu-text-xs);
    }
    .state {
      padding: var(--hpu-space-5);
    }
    .scroll {
      overflow: auto;
    }
    :host([virtual]) .scroll {
      max-block-size: var(--_max, 32rem);
    }
    :host([virtual]) .th {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
    }
    /* Fixed row height and single-line cells only in the table layout: cards grow with content. */
    @container (min-width: 641px) {
      :host([virtual]) .body .tr:not(.spacer) {
        block-size: var(--_rh, 48px);
      }
      :host([virtual]) .body .td {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-inline-size: 24rem;
      }
    }
    .foot {
      display: table-row-group;
    }
    .foot .td {
      border-block-start: 1px solid var(--hpu-border);
      border-block-end: 0;
      background: var(--hpu-surface-sunken);
      font-weight: var(--hpu-weight-medium);
    }
    .foot .tr + .tr .td {
      border-block-start: 0;
    }
    /* The label runs across the empty cells to its right without widening its own column. */
    .foot .flabel .value {
      display: block;
      inline-size: 0;
      overflow: visible;
      white-space: nowrap;
    }
    .spacer .td {
      padding: 0;
      border: 0;
    }
    .pager {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--hpu-space-2);
      padding: var(--hpu-space-2) var(--hpu-space-3);
      border-block-start: 1px solid var(--hpu-border);
      color: var(--hpu-text-muted);
      font-size: var(--hpu-text-sm);
    }
    .error {
      padding: var(--hpu-space-3);
    }
    .vh {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* Card list on narrow containers. Roles keep table semantics when display changes. */
    @container (max-width: 640px) {
      .table,
      .head,
      .body,
      .tr,
      .td {
        display: block;
      }
      .head {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      .sortbar {
        display: flex;
      }
      .body .tr {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: center;
        gap: var(--hpu-space-2) var(--hpu-space-3);
        padding: var(--hpu-space-3);
        border-block-end: 1px solid var(--hpu-border);
      }
      .body .tr:last-child {
        border-block-end: 0;
      }
      .td {
        padding: 0;
        border: 0;
        grid-column: 2;
        display: grid;
        grid-template-columns: minmax(5rem, 40%) 1fr;
        align-items: center;
        column-gap: var(--hpu-space-3);
        min-block-size: 28px;
        text-align: start !important;
      }
      .td[data-nowrap] {
        white-space: normal;
      }
      /* Cards leave out empty values instead of showing a label with nothing beside it. */
      .td[data-empty] {
        display: none;
      }
      .td[data-primary] {
        display: block;
        font-weight: var(--hpu-weight-medium);
      }
      .value {
        justify-self: start;
        min-inline-size: 0;
      }
      .td .label {
        display: block;
      }
      .td[data-primary] {
        grid-row: 1;
      }
      .td.pick-cell {
        grid-column: 1;
        grid-row: 1;
        inline-size: auto;
        /* Not the label/value grid of the data cells. */
        display: flex;
        justify-content: center;
      }
      .td.actions-cell {
        grid-column: 3;
        grid-row: 1;
        inline-size: auto;
        display: flex;
        justify-content: center;
      }
      .tr[data-selected] .td {
        background: none;
      }
      .tr[data-selected] {
        background: var(--hpu-primary-tint);
      }
      .tr[data-clickable]:hover .td {
        background: none;
      }
      .foot,
      .foot .tr {
        display: flex;
      }
      .foot {
        flex-direction: column;
      }
      .foot .tr {
        justify-content: space-between;
        gap: var(--hpu-space-3);
        padding: var(--hpu-space-2) var(--hpu-space-3);
        background: var(--hpu-surface-sunken);
        border-block-end: 0;
      }
      .foot .td {
        display: block;
        border: 0;
        background: none;
        min-block-size: 0;
      }
      .foot .fempty {
        display: none;
      }
      .foot .flabel .value {
        inline-size: auto;
        white-space: normal;
      }
      .foot .tr:first-child {
        border-block-start: 1px solid var(--hpu-border);
      }
    }
  `}get#r(){return this.dataSource?this.loaded:this.rows}get#i(){let e=this.sort;if(!e||this.manualSort||this.dataSource)return this.#r;let t=e.direction===`asc`?1:-1,n=t=>Sn(t,e.field);return[...this.#r].sort((e,r)=>{let i=n(e),a=n(r),o=i==null||i===``,s=a==null||a===``;return o||s?o===s?0:o?1:-1:t*wn(i,a)})}#a(e){this.sort=e,this.dispatchEvent(new CustomEvent(`hpu-sort`,{detail:{sort:e},bubbles:!0,composed:!0}))}#o(e){let t=this.sort?.field===e?this.sort.direction:void 0;this.#a(t===void 0?{field:e,direction:`asc`}:t===`asc`?{field:e,direction:`desc`}:void 0)}#s(e){this.selected=e,this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{selected:e},bubbles:!0,composed:!0}))}#c(e,t){let n=new Set(this.selected);t?n.add(e):n.delete(e),this.#s([...n])}#l(e){this.#s(e?this.#r.map(e=>String(Sn(e,this.rowKey))):[])}#u(e){if(e.sortable)return this.sort?.field===e.key?this.sort.direction===`asc`?`ascending`:`descending`:`none`}#d(){if(!this.sort)return``;let e=this.columns.find(e=>e.key===this.sort.field),t=A(this.sort.direction===`asc`?`table.sort_ascending`:`table.sort_descending`);return`${e?.label??this.sort.field}: ${t}`}#f(){let e=this.columns.filter(e=>e.sortable);if(!e.length)return x;let t=e.map(e=>({value:e.key,label:e.label}));return y`<div class="sortbar">
      <hpu-select
        size="sm"
        label=${A(`table.sort_by`)}
        .options=${t}
        .value=${this.sort?.field??``}
        @hpu-change=${e=>{e.stopPropagation();let t=e.detail.value;this.#a(t?{field:t,direction:this.sort?.direction??`asc`}:void 0)}}
      ></hpu-select>
      <hpu-icon-button
        label=${this.sort?.direction===`desc`?A(`table.sort_descending`):A(`table.sort_ascending`)}
        .icon=${this.sort?.direction===`desc`?Gt:Kt}
        ?disabled=${!this.sort}
        @click=${()=>this.sort&&this.#a({field:this.sort.field,direction:this.sort.direction===`asc`?`desc`:`asc`})}
      ></hpu-icon-button>
    </div>`}#p(){let e=this.#r.length>0&&this.selected.length===this.#r.length,t=this.selected.length>0&&!e;return y`<div class="head" role="rowgroup">
      <div class="tr" role="row">
        ${this.selectable?y`<div class="th narrow-cell" role="columnheader">
                <label class="pick">
                  <input
                    type="checkbox"
                    aria-label=${A(`table.select_all`)}
                    .checked=${e}
                    .indeterminate=${t}
                    @change=${e=>this.#l(e.target.checked)}
                  />
                </label>
              </div>`:x}
        ${this.columns.map(e=>y`<div
              class="th"
              role="columnheader"
              data-align=${e.align??`start`}
              aria-sort=${this.#u(e)??x}
              style=${e.width?`inline-size:${e.width}`:``}
            >
              ${e.sortable?y`<button
                      class="sort-btn"
                      type="button"
                      @click=${()=>this.#o(e.key)}
                    >
                      ${e.label}
                      <hpu-icon
                        class="sort-icon"
                        size="xs"
                        .path=${this.sort?.field===e.key?this.sort.direction===`asc`?Kt:Gt:on}
                      ></hpu-icon>
                    </button>`:e.label}
            </div>`)}
        ${this.rowActions?y`<div class="th narrow-cell" role="columnheader">
                <span class="vh">${A(`common.more`)}</span>
              </div>`:x}
      </div>
    </div>`}#m(e){let t=String(Sn(e,this.rowKey)),n=this.selected.includes(t),r=typeof this.rowActions==`function`?this.rowActions(e):this.rowActions;return y`<div
      class="tr"
      role="row"
      aria-selected=${this.selectable?String(n):x}
      ?data-selected=${n}
      ?data-clickable=${this.rowsClickable}
      @click=${this.rowsClickable?t=>{t.composedPath().some(e=>e instanceof HTMLElement&&e.matches(`input,button,hpu-menu,a`))||this.dispatchEvent(new CustomEvent(`hpu-row-click`,{detail:{row:e},bubbles:!0,composed:!0}))}:x}
    >
      ${this.selectable?y`<div class="td narrow-cell pick-cell" role="cell">
              <label class="pick">
                <input
                  type="checkbox"
                  aria-label=${A(`table.select_row`)}
                  .checked=${n}
                  @change=${e=>this.#c(t,e.target.checked)}
                />
              </label>
            </div>`:x}
      ${this.columns.map(t=>{let n=t.render?t.render(e):Sn(e,t.key),r=n==null||n===``;return y`<div
          class="td"
          role="cell"
          data-align=${t.align??`start`}
          ?data-primary=${t.primary}
          ?data-nowrap=${t.nowrap}
          ?data-empty=${r}
        >
          ${t.primary?x:y`<span class="label" aria-hidden="true">${t.label}</span>`}
          <span class="value">${r?t.emptyText??this.emptyCell:n}</span>
        </div>`})}
      ${r?y`<div class="td narrow-cell actions-cell" role="cell">
              <hpu-menu
                .items=${r}
                label=${A(`common.more`)}
                @hpu-select=${t=>{t.stopPropagation(),this.dispatchEvent(new CustomEvent(`hpu-row-action`,{detail:{id:t.detail.id,row:e},bubbles:!0,composed:!0}))}}
              ></hpu-menu>
            </div>`:x}
    </div>`}#h(){if(!this.footer.length||!this.columns.length)return x;let e=this.columns[this.columns.length-1].key;return y`<div class="foot" role="rowgroup">
      ${this.footer.map(t=>{let n=this.columns.some(e=>e.key===t.column)?t.column:e;return y`<div class="tr" role="row">
          ${this.selectable?y`<div class="td fempty" role="cell"></div>`:x}
          ${this.columns.map((e,r)=>{let i=r===0,a=e.key===n;return!i&&!a?y`<div class="td fempty" role="cell"></div>`:y`<div
              class=${i&&!a?`td flabel`:`td`}
              role=${i?`rowheader`:`cell`}
              data-align=${i&&!a?`start`:e.align??`start`}
              ?data-nowrap=${e.nowrap}
            >
              ${i?y`<span class="value">${t.label}</span>`:x}
              ${i&&a?` `:x}
              ${a?y`<span class="value">${t.value}</span>`:x}
            </div>`})}
          ${this.rowActions?y`<div class="td fempty" role="cell"></div>`:x}
        </div>`})}
    </div>`}connectedCallback(){super.connectedCallback(),typeof ResizeObserver<`u`&&(this.#n=new ResizeObserver(()=>this.#g()),this.#n.observe(this)),this.#_()}disconnectedCallback(){this.#n?.disconnect(),this.#t?.(),this.#t=void 0,this.#e++,super.disconnectedCallback()}willUpdate(e){(e.has(`query`)||e.has(`sort`)||e.has(`pageSize`))&&this.dataSource&&this.page!==0&&!e.has(`page`)&&(this.page=0)}updated(e){e.has(`dataSource`)?(this.#_(),this.#v(!0)):this.dataSource&&(e.has(`query`)||e.has(`sort`)||e.has(`pageSize`)||e.has(`page`))&&this.#v(!0),(e.has(`virtual`)||e.has(`maxHeight`))&&this.#g()}#g(){this.narrow=this.clientWidth>0&&this.clientWidth<=640,this.scroller&&(this.viewport=this.scroller.clientHeight)}#_(){this.#t?.(),this.#t=this.dataSource?.subscribe?.(()=>void this.#v(!1))}async#v(e){let t=this.dataSource;if(!t)return;let n=++this.#e;e&&(this.busy=!0);try{let e=await t.query({page:this.page,pageSize:this.pageSize,sort:this.sort,search:this.query.search||void 0,filters:this.query.filters});if(n!==this.#e)return;this.loaded=e.rows,this.total=e.total,this.failure=``,this.dispatchEvent(new CustomEvent(`hpu-data`,{detail:{total:e.total,facets:e.facets},bubbles:!0,composed:!0}))}catch(e){if(n!==this.#e)return;this.failure=P(e),this.dispatchEvent(new CustomEvent(`hpu-error`,{detail:{message:this.failure},bubbles:!0,composed:!0}))}finally{n===this.#e&&(this.busy=!1)}}#y(){if(!this.dataSource||this.total<=this.pageSize)return x;let e=this.page*this.pageSize+1,t=Math.min(this.total,(this.page+1)*this.pageSize);return y`<div class="pager">
      <span>${A(`table.page_of`,{from:e,to:t,total:this.total})}</span>
      <hpu-icon-button
        .path=${Xt}
        label=${A(`table.previous`)}
        ?disabled=${this.page===0}
        @hpu-click=${()=>--this.page}
      ></hpu-icon-button>
      <hpu-icon-button
        .path=${Zt}
        label=${A(`table.next`)}
        ?disabled=${t>=this.total}
        @hpu-click=${()=>this.page+=1}
      ></hpu-icon-button>
    </div>`}#b(){let e=this.#i;if(!this.virtual||this.narrow)return xn(e,e=>String(Sn(e,this.rowKey)),e=>this.#m(e));let t=dn(this.scrollPos,this.viewport||512,this.rowHeight,e.length),n=e=>e>0?y`<div class="tr spacer" role="presentation" aria-hidden="true">
            <div class="td" role="presentation" style="block-size:${e}px"></div>
          </div>`:x;return y`${n(t.before)}${xn(e.slice(t.start,t.end),e=>String(Sn(e,this.rowKey)),e=>this.#m(e))}${n(t.after)}`}render(){let e=this.#r,t=this.loading||this.busy,n=!t&&!this.failure&&e.length===0,r=this.dataSource?this.total:e.length;return y`
      <div class="wrap">
        ${this.#f()}
        ${this.failure?y`<hpu-callout class="error" tone="danger">${this.failure}</hpu-callout>`:x}
        <div
          class="scroll"
          style="--_max:${this.maxHeight};--_rh:${this.rowHeight}px"
          tabindex=${this.virtual&&!this.narrow?`0`:x}
          role=${this.virtual&&!this.narrow?`region`:x}
          aria-label=${this.virtual&&!this.narrow&&this.label?this.label:x}
          @scroll=${this.virtual?e=>{let t=e.currentTarget;this.scrollPos=t.scrollTop,this.viewport=t.clientHeight}:x}
        >
          <div
            class="table"
            role="table"
            aria-label=${this.label||x}
            aria-busy=${t?`true`:`false`}
            aria-rowcount=${r+1}
          >
            ${this.#p()}
            <div class="body" role="rowgroup">${this.#b()}</div>
            ${this.#h()}
          </div>
        </div>
        ${t&&e.length===0?y`<div class="state"><hpu-skeleton lines="4"></hpu-skeleton></div>`:x}
        ${n?y`<div class="state">
                <slot name="empty"
                  ><hpu-empty-state
                    .icon=${sn}
                    heading=${this.emptyHeading||A(`table.empty`)}
                    description=${this.emptyDescription}
                  ></hpu-empty-state
                ></slot>
              </div>`:x}
        ${this.#y()}
        <div class="vh" role="status" aria-live="polite">${this.#d()}</div>
      </div>
    `}};k([C({attribute:!1})],z.prototype,`columns`,void 0),k([C({attribute:!1})],z.prototype,`rows`,void 0),k([C({attribute:!1})],z.prototype,`footer`,void 0),k([C()],z.prototype,`label`,void 0),k([C({attribute:`row-key`})],z.prototype,`rowKey`,void 0),k([C({attribute:!1})],z.prototype,`sort`,void 0),k([C({type:Boolean,attribute:`manual-sort`})],z.prototype,`manualSort`,void 0),k([C({type:Boolean})],z.prototype,`selectable`,void 0),k([C({attribute:!1})],z.prototype,`selected`,void 0),k([C({attribute:!1})],z.prototype,`rowActions`,void 0),k([C({type:Boolean,reflect:!0})],z.prototype,`loading`,void 0),k([C({type:Boolean,attribute:`rows-clickable`})],z.prototype,`rowsClickable`,void 0),k([C({attribute:`empty-heading`})],z.prototype,`emptyHeading`,void 0),k([C({attribute:`empty-description`})],z.prototype,`emptyDescription`,void 0),k([C({attribute:`empty-cell`})],z.prototype,`emptyCell`,void 0),k([C({attribute:!1})],z.prototype,`dataSource`,void 0),k([C({attribute:!1})],z.prototype,`query`,void 0),k([C({type:Number,attribute:`page-size`})],z.prototype,`pageSize`,void 0),k([C({type:Boolean,reflect:!0})],z.prototype,`virtual`,void 0),k([C({type:Number,attribute:`row-height`})],z.prototype,`rowHeight`,void 0),k([C({attribute:`max-height`})],z.prototype,`maxHeight`,void 0),k([w()],z.prototype,`loaded`,void 0),k([w()],z.prototype,`total`,void 0),k([w()],z.prototype,`page`,void 0),k([w()],z.prototype,`busy`,void 0),k([w()],z.prototype,`failure`,void 0),k([w()],z.prototype,`scrollPos`,void 0),k([w()],z.prototype,`viewport`,void 0),k([w()],z.prototype,`narrow`,void 0),k([nt(`.scroll`)],z.prototype,`scroller`,void 0),z=k([O(`hpu-data-table`)],z);function Tn(e){if(e.matches(`:disabled`)||e.getAttribute(`tabindex`)===`-1`||e.hidden||e.closest(`[inert]`))return!1;let t=getComputedStyle(e);return t.visibility!==`hidden`&&t.display!==`none`}function En(e){let t=[],n=e=>{for(let t of Array.from(e.children)){if(t instanceof HTMLSlotElement){let e=t.assignedElements({flatten:!0});if(e.length){for(let t of e)r(t);continue}}r(t)}},r=e=>{e instanceof HTMLElement&&e.matches(`a[href], area[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]`)&&Tn(e)&&t.push(e),e.shadowRoot?n(e.shadowRoot):n(e)};return n(e),t}function Dn(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}function On(e,t={}){let n=Dn(),r=e.shadowRoot??e,i=t=>{if(t.key!==`Tab`)return;let n=En(r);if(!n.length){t.preventDefault(),e.focus();return}let i=n[0],a=n[n.length-1],o=Dn();t.shiftKey&&(o===i||!n.includes(o))?(t.preventDefault(),a.focus()):t.shiftKey||o!==a&&n.includes(o)||(t.preventDefault(),i.focus())};e.addEventListener(`keydown`,i),e.hasAttribute(`tabindex`)||(e.tabIndex=-1),(t.initialFocus??En(r)[0]??e).focus();let a=!1;return()=>{a||(a=!0,e.removeEventListener(`keydown`,i),t.restoreFocus!==!1&&n?.isConnected&&n.focus())}}var kn=0,An;function jn(){let e=document.documentElement;if(kn++===0){An={overflow:e.style.overflow,paddingInlineEnd:e.style.paddingInlineEnd};let t=window.innerWidth-e.clientWidth;e.style.overflow=`hidden`,t>0&&(e.style.paddingInlineEnd=`${t}px`)}let t=!1;return()=>{t||(t=!0,--kn===0&&An&&(e.style.overflow=An.overflow,e.style.paddingInlineEnd=An.paddingInlineEnd,An=void 0))}}var Mn=0,B=class extends S{constructor(...e){super(...e),this.open=!1,this.heading=``,this.size=`md`,this.hideClose=!1,this.fullscreenMobile=!1,this.hasActions=!1,this.#e=`hpu-modal-title-${Mn++}`}#e;#t;#n;static{this.styles=o`
    dialog {
      box-sizing: border-box;
      inline-size: min(var(--_w, 560px), calc(100vw - 2 * var(--hpu-space-4)));
      max-block-size: calc(100vh - 2 * var(--hpu-space-4));
      padding: 0;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-lg);
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
      box-shadow: var(--hpu-shadow-2);
      font-family: var(--hpu-font);
      overflow: hidden;
    }
    /* Focus lands on the dialog itself when it has no tabbable content yet; no ring there. */
    dialog:focus-visible {
      outline: none;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog::backdrop {
      background: color-mix(in srgb, var(--hpu-text) 45%, transparent);
    }
    :host([size='sm']) dialog {
      --_w: 400px;
    }
    :host([size='lg']) dialog {
      --_w: 800px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: var(--hpu-space-2);
      padding: var(--hpu-space-3) var(--hpu-space-4);
      border-block-end: 1px solid var(--hpu-border);
    }
    h2 {
      flex: 1;
      margin: 0;
      font-size: var(--hpu-text-lg);
      font-weight: var(--hpu-weight-bold);
    }
    .body {
      flex: 1;
      overflow: auto;
      padding: var(--hpu-space-4);
    }
    .foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--hpu-space-2);
      padding: var(--hpu-space-3) var(--hpu-space-4);
      border-block-start: 1px solid var(--hpu-border);
    }
    .foot:not(.filled) {
      display: none;
    }
    @media (max-width: 640px) {
      /* Bottom sheet: as tall as its content, never under the status bar or home indicator. */
      dialog[open] {
        inline-size: 100vw;
        max-inline-size: 100vw;
        max-block-size: calc(100dvh - env(safe-area-inset-top, 0px) - var(--hpu-space-4));
        margin: auto 0 0;
        padding: 0 env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px)
          env(safe-area-inset-left, 0px);
        border: 0;
        border-radius: var(--hpu-radius-lg) var(--hpu-radius-lg) 0 0;
      }
      :host([fullscreen-mobile]) dialog[open] {
        block-size: 100dvh;
        max-block-size: 100dvh;
        margin: 0;
        padding-block-start: env(safe-area-inset-top, 0px);
        border-radius: 0;
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      dialog[open] {
        animation: pop var(--hpu-duration) var(--hpu-ease);
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  `}render(){return y`<dialog
      aria-labelledby=${this.#e}
      @cancel=${this.#s}
      @click=${this.#c}
    >
      <div class="head">
        <h2 id=${this.#e}>${this.heading}</h2>
        ${this.hideClose?x:y`<hpu-icon-button
                .path=${Qt}
                .label=${A(`common.close`)}
                @hpu-click=${()=>this.#o(`button`)}
              ></hpu-icon-button>`}
      </div>
      <div class="body"><slot></slot></div>
      <div class="foot ${this.hasActions?`filled`:``}">
        <slot
          name="actions"
          @slotchange=${e=>this.hasActions=e.target.assignedNodes().some(e=>e.nodeType===Node.ELEMENT_NODE||!!e.textContent?.trim())}
        ></slot>
      </div>
    </dialog>`}updated(e){e.has(`open`)&&(this.open&&!this.dialog.open?this.#r():!this.open&&this.dialog.open&&this.#i())}disconnectedCallback(){super.disconnectedCallback(),this.#a()}#r(){this.dialog.showModal(),this.#n=jn();let e=this.querySelector(`[autofocus]`);this.#t=On(this.dialog,{initialFocus:e})}#i(){this.#a(),this.dialog.close()}#a(){this.#t?.(),this.#n?.(),this.#t=this.#n=void 0}#o(e){let t=new CustomEvent(`hpu-close`,{detail:{reason:e},bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(t)&&(this.open=!1)}#s(e){e.preventDefault(),this.#o(`escape`)}#c(e){e.target===this.dialog&&this.#o(`backdrop`)}};k([C({type:Boolean,reflect:!0})],B.prototype,`open`,void 0),k([C()],B.prototype,`heading`,void 0),k([C({reflect:!0})],B.prototype,`size`,void 0),k([C({type:Boolean,attribute:`hide-close`})],B.prototype,`hideClose`,void 0),k([C({type:Boolean,reflect:!0,attribute:`fullscreen-mobile`})],B.prototype,`fullscreenMobile`,void 0),k([w()],B.prototype,`hasActions`,void 0),k([nt(`dialog`)],B.prototype,`dialog`,void 0),B=k([O(`hpu-modal`)],B);var V=class extends S{constructor(...e){super(...e),this.heading=``,this.message=``,this.tone=`primary`,this.confirmLabel=``,this.cancelLabel=``,this.open=!1}render(){let e=(this.initialFocus??(this.tone===`danger`?`cancel`:`confirm`))===`cancel`;return y`<hpu-modal
      size="sm"
      hide-close
      .open=${this.open}
      .heading=${this.heading}
      @hpu-close=${e=>{e.stopPropagation(),this.#e(!1)}}
    >
      <p style="margin:0;line-height:var(--hpu-leading-normal)">${this.message}</p>
      <hpu-button
        slot="actions"
        variant="text"
        tone="gray"
        ?autofocus=${e}
        @hpu-click=${()=>this.#e(!1)}
        >${this.cancelLabel||A(`common.cancel`)}</hpu-button
      >
      <hpu-button
        slot="actions"
        variant="filled"
        tone=${this.tone}
        ?autofocus=${!e}
        @hpu-click=${()=>this.#e(!0)}
        >${this.confirmLabel||A(`common.confirm`)}</hpu-button
      >
    </hpu-modal>`}#e(e){this.open=!1,this.dispatchEvent(new CustomEvent(`hpu-confirm-result`,{detail:{confirmed:e},bubbles:!0,composed:!0}))}};k([C()],V.prototype,`heading`,void 0),k([C()],V.prototype,`message`,void 0),k([C()],V.prototype,`tone`,void 0),k([C({attribute:`confirm-label`})],V.prototype,`confirmLabel`,void 0),k([C({attribute:`cancel-label`})],V.prototype,`cancelLabel`,void 0),k([C({type:Boolean})],V.prototype,`open`,void 0),k([C({attribute:`initial-focus`})],V.prototype,`initialFocus`,void 0),V=k([O(`hpu-confirm`)],V);function Nn(e){return new Promise(t=>{let n=document.createElement(`hpu-confirm`);n.heading=e.title,n.message=e.message,n.tone=e.tone??`primary`,n.confirmLabel=e.confirmLabel??``,n.cancelLabel=e.cancelLabel??``,n.initialFocus=e.initialFocus,n.addEventListener(`hpu-confirm-result`,e=>{t(e.detail.confirmed),setTimeout(()=>n.remove(),0)}),(e.host??document.body).append(n),n.updateComplete.then(()=>n.open=!0)})}var Pn=e=>e===`date`||e===`time`||e===`datetime-local`,H=class extends I{constructor(...e){super(...e),this.type=`text`,this.autocomplete=``,this.inputmode=``,this.pattern=``,this.icon=``,this.hasEnd=!1}static{this.styles=[...I.styles,o`
      .wrap {
        position: relative;
        display: block;
      }
      .icon {
        position: absolute;
        inset-inline-start: var(--hpu-space-3);
        inset-block: 0;
        display: flex;
        align-items: center;
        color: var(--hpu-text-muted);
        pointer-events: none;
      }
      /* WebKit date and time fields: line the value up with other fields and give a set value
         the normal text colour (Safari greys it otherwise; iOS centres it). */
      .control::-webkit-datetime-edit,
      .control::-webkit-datetime-edit-fields-wrapper {
        padding: 0;
      }
      .control::-webkit-date-and-time-value {
        margin: 0;
        text-align: start;
      }
      .control.has-value::-webkit-datetime-edit,
      .control.has-value::-webkit-datetime-edit-text,
      .control.has-value::-webkit-datetime-edit-day-field,
      .control.has-value::-webkit-datetime-edit-month-field,
      .control.has-value::-webkit-datetime-edit-year-field,
      .control.has-value::-webkit-datetime-edit-hour-field,
      .control.has-value::-webkit-datetime-edit-minute-field {
        color: var(--hpu-text);
      }
      .row {
        display: flex;
        align-items: center;
      }
      .row.has-end {
        gap: var(--hpu-space-2);
      }
      .row > .control,
      .row > .wrap {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      .end {
        display: flex;
        flex: none;
        align-items: center;
        gap: var(--hpu-space-2);
      }
      /* iOS gives date inputs an intrinsic width and centres the value; use the field's own. */
      @supports (-webkit-touch-callout: none) {
        .control.date {
          -webkit-appearance: none;
          appearance: none;
          text-align: start;
        }
      }
      /* WebKit lays the date's inner box out at the top of the field instead of centring it, so
         the field's height comes from the padding (border is 1px each side). */
      .control.date {
        padding-block: calc((var(--_h) - 1lh - 2px) / 2);
      }
      .control.has-icon {
        padding-inline-start: calc(var(--hpu-space-3) + 1.5rem);
      }
    `]}renderControl({id:e,describedBy:t}){let n=y`<input
      class=${[`control`,this.icon&&`has-icon`,this.value&&`has-value`,Pn(this.type)&&`date`].filter(Boolean).join(` `)}
      part="control"
      id=${e}
      .type=${this.type}
      .value=${gn(this.value)}
      name=${this.name||x}
      placeholder=${this.placeholder||x}
      autocomplete=${this.autocomplete||x}
      inputmode=${this.inputmode||x}
      pattern=${this.pattern||x}
      maxlength=${j(this.maxlength)}
      ?required=${this.required}
      ?disabled=${this.disabled}
      ?readonly=${this.readonly}
      aria-invalid=${this.error?`true`:`false`}
      aria-describedby=${j(t)}
      @input=${this.onInput}
      @change=${this.onChange}
    />`,r=this.icon?y`<span class="wrap"
          ><span class="icon"><hpu-icon .path=${this.icon}></hpu-icon></span>${n}</span
        >`:n;return y`<span class="row ${this.hasEnd?`has-end`:``}"
      >${r}<span class="end"
        ><slot
          name="end"
          @slotchange=${e=>this.hasEnd=e.target.assignedElements().length>0}
        ></slot></span
    ></span>`}};k([C()],H.prototype,`type`,void 0),k([C()],H.prototype,`autocomplete`,void 0),k([C()],H.prototype,`inputmode`,void 0),k([C()],H.prototype,`pattern`,void 0),k([C({type:Number})],H.prototype,`maxlength`,void 0),k([C()],H.prototype,`icon`,void 0),k([w()],H.prototype,`hasEnd`,void 0),H=k([O(`hpu-input`)],H);var U=class extends S{constructor(...e){super(...e),this.selected=!1,this.removable=!1,this.disabled=!1,this.tone=`primary`,this.size=`md`,this.icon=``,this.noIcon=!1,this.removeLabel=``}static{this.styles=[E,D,Tt,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        display: inline-flex;
      }
      .wrap {
        display: inline-flex;
        align-items: center;
        min-block-size: calc(var(--_h) * 0.8);
        border: 1px solid var(--hpu-border-strong);
        border-radius: var(--hpu-radius-pill);
        background: var(--hpu-surface-raised);
        color: var(--hpu-text);
        font: var(--hpu-weight-medium) var(--_font) / var(--hpu-leading-tight) var(--hpu-font);
      }
      :host([selected]) .wrap {
        background: var(--_tint);
        border-color: var(--_text);
        color: var(--_text);
      }
      :host([disabled]) .wrap {
        opacity: 0.5;
      }
      .control {
        display: inline-flex;
        align-items: center;
        gap: var(--hpu-space-1);
        align-self: stretch;
        padding-inline: calc(var(--_pad) * 0.75);
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      /* The wrapper no longer clips, so the end controls round their own hover background. */
      .control:first-child {
        border-start-start-radius: var(--hpu-radius-pill);
        border-end-start-radius: var(--hpu-radius-pill);
      }
      .control:last-child {
        border-start-end-radius: var(--hpu-radius-pill);
        border-end-end-radius: var(--hpu-radius-pill);
      }
      .control:hover:not(:disabled) {
        background: var(--hpu-hover);
      }
      .control:disabled {
        cursor: not-allowed;
      }
      .count {
        padding-inline: var(--hpu-space-2);
        border-radius: var(--hpu-radius-pill);
        background: var(--hpu-surface-sunken);
        color: var(--hpu-text);
        font-size: 0.85em;
      }
      .remove {
        padding-inline: var(--hpu-space-2);
      }
      .remove hpu-icon {
        --_icon: calc(var(--_font) + 2px);
      }
      hpu-icon.lead,
      ::slotted([slot='icon']) {
        --_icon: calc(var(--_font) + 2px);
      }
    `]}#e(){return this.noIcon?x:this.icon?y`<hpu-icon class="lead" .path=${this.icon}></hpu-icon>`:this.selected?y`<hpu-icon class="lead check" .path=${qt}></hpu-icon>`:x}render(){return y`<span class="wrap">
      <button
        class="control"
        part="control"
        type="button"
        aria-pressed=${this.selected?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${this.#t}
      >
        ${this.noIcon?x:y`<slot name="icon">${this.#e()}</slot>`}
        <slot></slot>
        ${this.count===void 0?x:y`<span class="count">${this.count}</span>`}
      </button>
      ${this.removable?y`<button
              class="control remove"
              type="button"
              aria-label=${this.removeLabel||A(`common.dismiss`)}
              ?disabled=${this.disabled}
              @click=${this.#n}
            >
              <hpu-icon .path=${Qt}></hpu-icon>
            </button>`:x}
    </span>`}#t(){this.selected=!this.selected,this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{selected:this.selected},bubbles:!0,composed:!0}))}#n(){this.dispatchEvent(new CustomEvent(`hpu-remove`,{bubbles:!0,composed:!0}))}};k([C({type:Boolean,reflect:!0})],U.prototype,`selected`,void 0),k([C({type:Number})],U.prototype,`count`,void 0),k([C({type:Boolean,reflect:!0})],U.prototype,`removable`,void 0),k([C({type:Boolean,reflect:!0})],U.prototype,`disabled`,void 0),k([C({reflect:!0})],U.prototype,`tone`,void 0),k([C({reflect:!0})],U.prototype,`size`,void 0),k([C()],U.prototype,`icon`,void 0),k([C({type:Boolean,attribute:`no-icon`,reflect:!0})],U.prototype,`noIcon`,void 0),k([C({attribute:`remove-label`})],U.prototype,`removeLabel`,void 0),U=k([O(`hpu-chip`)],U);var Fn=e=>e===void 0||e===``?[]:Array.isArray(e)?e:[e],In=e=>Object.values(e).reduce((e,t)=>e+Fn(t).length,0),Ln=0,W=class extends S{constructor(...e){super(...e),this.filters=[],this.value={search:``,filters:{}},this.searchLabel=``,this.searchPlaceholder=``,this.searchDebounce=250,this.advancedCount=0,this.open=!1,this.draft={},this.hasSlotted=!1,this.#e=`hpu-filters-${Ln++}`,this.#o=e=>{e.composedPath().some(e=>e===this.panel||e===this.trigger)||this.#a(!1)},this.#s=e=>{if(e.key===`Escape`){if(e.composedPath().some(e=>e instanceof HTMLElement&&e.matches(`hpu-select[open]`)))return;e.stopPropagation(),this.#a()}}}#e;#t;#n;static{this.styles=o`
    :host {
      display: block;
      container-type: inline-size;
      font-family: var(--hpu-font);
      color: var(--hpu-text);
    }
    :host([hidden]) {
      display: none;
    }
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    .bar {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--hpu-space-2);
    }
    hpu-input {
      inline-size: 20rem;
      max-inline-size: 100%;
      min-inline-size: 0;
    }
    .trigger {
      position: relative;
      display: inline-flex;
    }
    /* The trigger sits beside fields, so it takes their border and text color. */
    .trigger hpu-button {
      --hpu-gray-border: var(--hpu-border-strong);
      --hpu-gray-text: var(--hpu-text);
    }
    .count {
      position: absolute;
      inset-block-start: -6px;
      inset-inline-end: -6px;
      pointer-events: none;
    }
    .panel {
      position: fixed;
      inset: auto;
      margin: 0;
      inline-size: min(24rem, calc(100vw - 16px));
      max-block-size: min(32rem, calc(100vh - 16px));
      overflow: auto;
      padding: var(--hpu-space-4);
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-lg);
      box-shadow: var(--hpu-shadow-2);
    }
    .panel:not(:popover-open) {
      display: none;
    }
    /* Bottom sheet on phones: keep Apply clear of the home indicator and side insets. */
    .panel[data-sheet] {
      padding-block-end: calc(var(--hpu-space-4) + env(safe-area-inset-bottom, 0px));
      padding-inline: calc(var(--hpu-space-4) + env(safe-area-inset-left, 0px))
        calc(var(--hpu-space-4) + env(safe-area-inset-right, 0px));
    }
    .panel:focus-visible {
      outline: none;
    }
    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--hpu-space-3);
      margin-block-end: var(--hpu-space-3);
    }
    .panel-actions {
      display: flex;
      align-items: center;
      gap: var(--hpu-space-1);
    }
    .panel-title {
      margin: 0;
      font-size: var(--hpu-text-md);
      font-weight: var(--hpu-weight-bold);
    }
    .groups {
      display: flex;
      flex-direction: column;
      gap: var(--hpu-space-4);
    }
    .group-label {
      display: block;
      margin-block-end: var(--hpu-space-2);
      color: var(--hpu-text-muted);
      font-size: var(--hpu-text-xs);
      font-weight: var(--hpu-weight-medium);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--hpu-space-2);
    }
    .panel-foot {
      margin-block-start: var(--hpu-space-4);
    }
    .vh {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    @container (max-width: 480px) {
      hpu-input {
        inline-size: auto;
        flex: 1;
      }
    }
  `}disconnectedCallback(){clearTimeout(this.#t),this.#a(!1),super.disconnectedCallback()}updated(e){e.has(`open`)&&(this.open?this.#r():this.#i())}async#r(){if(this.trigger||await this.updateComplete,await this.trigger?.querySelector(`hpu-button`)?.updateComplete,!this.open||!this.panel||!this.trigger||this.panel.matches(`:popover-open`))return;this.draft=structuredClone(this.value.filters),this.panel.showPopover();let e=this.clientWidth<480;this.panel.toggleAttribute(`data-sheet`,e),e?Object.assign(this.panel.style,{inset:`auto 0 0 0`,inlineSize:`auto`,maxBlockSize:`85vh`,borderEndStartRadius:`0`,borderEndEndRadius:`0`}):(this.panel.removeAttribute(`style`),this.#n=fn(this.trigger,this.panel,{align:`end`})),document.addEventListener(`pointerdown`,this.#o,!0),document.addEventListener(`keydown`,this.#s,!0),this.panel.focus()}#i(){this.#n?.(),this.#n=void 0,document.removeEventListener(`pointerdown`,this.#o,!0),document.removeEventListener(`keydown`,this.#s,!0),this.panel?.matches(`:popover-open`)&&this.panel.hidePopover()}#a(e=!0){this.open&&(this.open=!1,this.#i(),e&&this.trigger?.querySelector(`hpu-button`)?.focus())}#o;#s;#c(e){this.value=e,this.dispatchEvent(new CustomEvent(`hpu-filter-change`,{detail:{value:e},bubbles:!0,composed:!0}))}#l(e){clearTimeout(this.#t),this.searchDraft=void 0,e!==this.value.search&&this.#c({...this.value,search:e})}#u(e){e.stopPropagation(),this.searchDraft=e.detail.value,clearTimeout(this.#t),this.#t=setTimeout(()=>this.#l(e.detail.value),this.searchDebounce)}#d(e,t){let n=Fn(this.draft[e.key]),r=n.includes(t),i=e.multiple?r?n.filter(e=>e!==t):[...n,t]:r?[]:[t],a={...this.draft};i.length?a[e.key]=e.multiple?i:i[0]:delete a[e.key],this.draft=a}#f(e,t){let n={...this.draft};t.length?n[e.key]=e.multiple?t:t[0]:delete n[e.key],this.draft=n}#p(){this.#c({...this.value,filters:this.draft}),this.#a()}#m(){this.#h>0||this.value.search?(clearTimeout(this.#t),this.searchDraft=void 0,this.dispatchEvent(new CustomEvent(`hpu-reset`,{bubbles:!0,composed:!0})),this.#c({search:``,filters:{}}),this.#a()):this.draft={}}get#h(){return In(this.value.filters)+this.advancedCount}#g(e){let t=Fn(this.draft[e.key]),n=e.options.map(t=>{let n=t.count??this.facets?.[e.key]?.[t.value];return{value:t.value,label:n===void 0?t.label:`${t.label} (${n})`}});return y`<hpu-select
      size="sm"
      clearable
      label=${e.label}
      ?multiple=${e.multiple}
      ?searchable=${e.searchable}
      search-mode=${e.searchMode??x}
      .options=${n}
      .value=${t[0]??``}
      .values=${t}
      @hpu-change=${t=>{t.stopPropagation(),this.#f(e,t.detail.values??(t.detail.value?[t.detail.value]:[]))}}
    ></hpu-select>`}#_(e){if(e.type===`select`)return this.#g(e);let t=Fn(this.draft[e.key]);return y`<div role="group" aria-labelledby="${this.#e}-${e.key}">
      <span class="group-label" id="${this.#e}-${e.key}">${e.label}</span>
      <div class="chips">
        ${e.options.map(n=>y`<hpu-chip
            size="sm"
            .count=${n.count??this.facets?.[e.key]?.[n.value]}
            ?selected=${t.includes(n.value)}
            @hpu-select=${t=>{t.stopPropagation(),this.#d(e,n.value)}}
            >${n.label}</hpu-chip
          >`)}
      </div>
    </div>`}render(){let e=this.#h,t=e>0||!!this.value.search||In(this.draft)>0;return y`
      <div class="bar">
        <hpu-input
          type="search"
          hide-label
          .icon=${nn}
          label=${this.searchLabel||A(`common.search`)}
          placeholder=${this.searchPlaceholder||A(`common.search`)}
          .value=${this.searchDraft??this.value.search}
          @hpu-input=${this.#u}
          @hpu-change=${e=>{e.stopPropagation(),this.#l(e.detail.value)}}
        ></hpu-input>
        ${this.filters.length||this.hasSlotted?y`<span class="trigger">
                <hpu-button
                  variant="outlined"
                  tone="gray"
                  aria-label=${A(`filter.title`)}
                  haspopup="dialog"
                  expanded=${this.open?`true`:`false`}
                  @click=${()=>this.open=!this.open}
                >
                  <hpu-icon slot="icon" .path=${en}></hpu-icon>
                  ${A(`filter.title`)}
                </hpu-button>
                ${e?y`<hpu-badge class="count" tone="primary" size="sm">${e}</hpu-badge>`:x}
              </span>`:x}
      </div>
      <div
        class="panel"
        popover="manual"
        role="dialog"
        aria-label=${A(`filter.title`)}
        tabindex="-1"
      >
        <div class="panel-head">
          <h2 class="panel-title">${A(`filter.title`)}</h2>
          <span class="panel-actions">
            ${t?y`<hpu-button variant="text" tone="danger" size="sm" @click=${this.#m}
                    >${A(`common.reset`)}</hpu-button
                  >`:x}
            <hpu-icon-button
              class="close"
              .path=${Qt}
              .label=${A(`common.close`)}
              size="sm"
              @hpu-click=${()=>this.#a()}
            ></hpu-icon-button>
          </span>
        </div>
        <div class="groups">
          ${this.filters.map(e=>this.#_(e))}
          <slot
            name="advanced"
            @slotchange=${e=>this.hasSlotted=e.target.assignedNodes().length>0}
          ></slot>
        </div>
        <div class="panel-foot">
          <hpu-button @click=${this.#p}>${A(`filter.apply`)}</hpu-button>
        </div>
      </div>
      <span class="vh" role="status" aria-live="polite"
        >${e?A(`filter.active_count`,{count:e}):``}</span
      >
    `}};k([C({attribute:!1})],W.prototype,`filters`,void 0),k([C({attribute:!1})],W.prototype,`value`,void 0),k([C({attribute:!1})],W.prototype,`facets`,void 0),k([C({attribute:`search-label`})],W.prototype,`searchLabel`,void 0),k([C({attribute:`search-placeholder`})],W.prototype,`searchPlaceholder`,void 0),k([C({type:Number,attribute:`search-debounce`})],W.prototype,`searchDebounce`,void 0),k([C({type:Number,attribute:`advanced-count`})],W.prototype,`advancedCount`,void 0),k([C({type:Boolean,reflect:!0})],W.prototype,`open`,void 0),k([w()],W.prototype,`draft`,void 0),k([w()],W.prototype,`searchDraft`,void 0),k([w()],W.prototype,`hasSlotted`,void 0),k([nt(`.panel`)],W.prototype,`panel`,void 0),k([nt(`.trigger`)],W.prototype,`trigger`,void 0),W=k([O(`hpu-filter-bar`)],W);var G=class extends S{constructor(...e){super(...e),this.heading=``,this.description=``,this.icon=``,this.headingLevel=2,this.collapsible=!1,this.open=!0,this.compact=!1,this.aside=!1,this.plain=!1,this.hasFooter=!1,this.hasIconSlot=!1}static{this.styles=[E,Tt,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        --_gap: var(--hpu-space-4);
        display: block;
        container-type: inline-size;
        font-family: var(--hpu-font);
        color: var(--hpu-text);
      }
      :host([compact]) {
        --_gap: var(--hpu-space-3);
      }
      :host([hidden]) {
        display: none;
      }
      .section {
        background: var(--hpu-surface-raised);
        border: var(--hpu-surface-border);
        box-shadow: var(--hpu-surface-shadow);
        border-radius: var(--hpu-radius-lg);
        overflow: hidden;
      }
      :host([plain]) .section {
        background: none;
        border: 0;
        border-radius: 0;
        /* No surface to round, and clipping would cut off focus rings at the content edge. */
        overflow: visible;
      }
      .head {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-3);
        padding: var(--_gap);
      }
      :host([plain]) .head {
        padding-inline: 0;
      }
      :host([tone]) .head {
        background: var(--_tint);
        border-block-end: 1px solid var(--_border);
      }
      :host([collapsible]) .head,
      .head.clickable {
        cursor: pointer;
      }
      .lead[hidden] {
        display: none;
      }
      .lead {
        display: inline-flex;
        color: var(--hpu-text-muted);
      }
      :host([tone]) .lead {
        color: var(--_text);
      }
      .titles {
        flex: 1;
        min-inline-size: 0;
      }
      .heading {
        margin: 0;
        font-size: var(--hpu-text-md);
        font-weight: var(--hpu-weight-bold);
        line-height: var(--hpu-leading-tight);
      }
      .description {
        margin: var(--hpu-space-1) 0 0;
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-sm);
      }
      /* Muted text does not reach 4.5:1 on every tint (warning on dark themes). */
      :host([tone]) .description {
        color: var(--hpu-text);
      }
      .toggle {
        display: inline-flex;
        align-items: center;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      .chevron {
        display: inline-flex;
        transition: transform var(--hpu-duration) var(--hpu-ease);
      }
      :host(:not([open])) .chevron {
        transform: rotate(-90deg);
      }
      :host(:not([open]):dir(rtl)) .chevron {
        transform: rotate(90deg);
      }
      .actions {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-2);
      }
      .content {
        padding: var(--_gap);
        padding-block-start: 0;
      }
      :host([tone]) .content,
      .head + .panel .content:first-child {
        padding-block-start: var(--_gap);
      }
      :host([plain]) .content {
        padding-inline: 0;
      }
      .footer {
        padding: var(--hpu-space-3) var(--_gap);
        background: var(--hpu-surface-sunken);
        border-block-start: 1px solid var(--hpu-border);
      }
      :host([plain]) .footer {
        background: none;
        padding-inline: 0;
      }
      [hidden] {
        display: none !important;
      }

      /* Aside: heading beside the content when the container is wide enough. */
      @container (min-width: 640px) {
        :host([aside]) .section {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
          gap: var(--hpu-space-5);
          background: none;
          border: 0;
          border-radius: 0;
          overflow: visible;
        }
        :host([aside]) .head {
          align-items: flex-start;
          padding: 0;
          background: none;
          border: 0;
        }
        :host([aside]) .panel {
          background: var(--hpu-surface-raised);
          border: var(--hpu-surface-border);
          box-shadow: var(--hpu-surface-shadow);
          border-radius: var(--hpu-radius-lg);
          overflow: hidden;
        }
        :host([aside]) .content {
          padding-block-start: var(--_gap);
        }
      }
    `]}render(){let e=y`<slot name="icon" @slotchange=${this.#e}
      >${this.icon?y`<hpu-icon .path=${this.icon}></hpu-icon>`:x}</slot
    >`,t=y`<span class="heading">${this.heading}</span>`;return y`<div class="section">
      <div class="head" @click=${this.#n}>
        <span class="lead" ?hidden=${!this.icon&&!this.hasIconSlot}>${e}</span>
        <div class="titles">
          <div role="heading" aria-level=${this.headingLevel}>
            ${this.collapsible?y`<button
                    class="toggle control"
                    type="button"
                    aria-expanded=${this.open?`true`:`false`}
                    aria-controls="body"
                    @click=${e=>{e.stopPropagation(),this.#r()}}
                  >
                    ${t}
                  </button>`:t}
          </div>
          ${this.description?y`<p class="description">${this.description}</p>`:x}
        </div>
        <div class="actions"><slot name="actions"></slot></div>
        ${this.collapsible?y`<span class="chevron" aria-hidden="true"
                ><hpu-icon .path=${Yt}></hpu-icon
              ></span>`:x}
      </div>
      <div class="panel" id="body" ?hidden=${!this.open}>
        <div class="content"><slot></slot></div>
        <div class="footer" ?hidden=${!this.hasFooter}>
          <slot name="footer" @slotchange=${this.#t}></slot>
        </div>
      </div>
    </div>`}#e(e){this.hasIconSlot=e.target.assignedNodes().length>0}#t(e){this.hasFooter=e.target.assignedNodes().length>0}#n(e){this.collapsible&&(e.composedPath().some(e=>e instanceof HTMLElement&&e.classList.contains(`actions`))||this.#r())}#r(){this.open=!this.open,this.dispatchEvent(new CustomEvent(`hpu-toggle`,{detail:{open:this.open},bubbles:!0,composed:!0}))}};k([C()],G.prototype,`heading`,void 0),k([C()],G.prototype,`description`,void 0),k([C()],G.prototype,`icon`,void 0),k([C({type:Number,attribute:`heading-level`})],G.prototype,`headingLevel`,void 0),k([C({type:Boolean})],G.prototype,`collapsible`,void 0),k([C({type:Boolean,reflect:!0})],G.prototype,`open`,void 0),k([C({type:Boolean,reflect:!0})],G.prototype,`compact`,void 0),k([C({type:Boolean,reflect:!0})],G.prototype,`aside`,void 0),k([C({type:Boolean,reflect:!0})],G.prototype,`plain`,void 0),k([C({reflect:!0})],G.prototype,`tone`,void 0),k([w()],G.prototype,`hasFooter`,void 0),k([w()],G.prototype,`hasIconSlot`,void 0),G=k([O(`hpu-section`)],G);var K=class extends S{constructor(...e){super(...e),this.heading=``,this.description=``,this.icon=``,this.aside=!1,this.compact=!1,this.plain=!1,this.columns=1}static{this.styles=o`
    :host {
      /* Long unbroken text wraps instead of overflowing the component. */
      overflow-wrap: anywhere;
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(var(--_cols, 1), minmax(0, 1fr));
      gap: var(--hpu-space-4);
      align-items: start;
    }
    /*
     * A switch or checkbox without a field label has nothing above it, so beside a labelled
     * field in the same row it would sit higher. Drop it by the height of a field label so its
     * control lines up with its neighbours' controls. Only in side-by-side layouts.
     */
    :host(:not([columns='1'])) ::slotted(hpu-switch:not([label])),
    :host(:not([columns='1'])) ::slotted(hpu-checkbox:not([label])) {
      margin-block-start: var(
        --_label-offset,
        calc(var(--hpu-text-sm) * var(--hpu-leading-tight) + var(--hpu-space-1))
      );
    }
    ::slotted([data-span='full']) {
      grid-column: 1 / -1;
    }
    ::slotted([data-span='2']) {
      grid-column: span 2;
    }
    ::slotted([data-span='3']) {
      grid-column: span 3;
    }
    ::slotted([data-span='4']) {
      grid-column: span 4;
    }
    @container (max-width: 480px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
      ::slotted([data-span]) {
        grid-column: auto;
      }
      ::slotted(hpu-switch:not([label])),
      ::slotted(hpu-checkbox:not([label])) {
        margin-block-start: 0 !important;
      }
    }
  `}render(){return y`
      <hpu-section
        heading=${this.heading}
        description=${this.description}
        .icon=${this.icon}
        ?aside=${this.aside}
        ?compact=${this.compact}
        ?plain=${this.plain}
      >
        <slot name="actions" slot="actions"></slot>
        <div
          class="grid"
          style="--_cols:${Math.min(4,Math.max(1,Math.round(this.columns)||1))}"
        >
          <slot></slot>
        </div>
      </hpu-section>
    `}};k([C()],K.prototype,`heading`,void 0),k([C()],K.prototype,`description`,void 0),k([C()],K.prototype,`icon`,void 0),k([C({type:Boolean,reflect:!0})],K.prototype,`aside`,void 0),k([C({type:Boolean,reflect:!0})],K.prototype,`compact`,void 0),k([C({type:Boolean,reflect:!0})],K.prototype,`plain`,void 0),k([C({type:Number,reflect:!0})],K.prototype,`columns`,void 0),K=k([O(`hpu-form-section`)],K);var Rn=class extends S{constructor(...e){super(...e),this.dirty=!1,this.snapshot=``,this.hasActions=!1,this.#e=!1,this.#i=()=>{this.#e&&this.#a(JSON.stringify(this.values)!==this.snapshot)}}#e;static{this.styles=o`
    :host {
      display: block;
      font-family: var(--hpu-font);
      color: var(--hpu-text);
    }
    :host([hidden]) {
      display: none;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: var(--hpu-space-5);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--hpu-space-2);
      margin-block-start: var(--hpu-space-5);
    }
    .actions[hidden] {
      display: none;
    }
  `}render(){return y`
      <div
        class="body"
        @keydown=${this.#n}
        @click=${this.#r}
        @input=${this.#i}
        @change=${this.#i}
        @hpu-input=${this.#i}
        @hpu-change=${this.#i}
      >
        <slot @slotchange=${this.#t}></slot>
        <div class="actions" ?hidden=${!this.hasActions}>
          <slot
            name="actions"
            @slotchange=${e=>this.hasActions=e.target.assignedNodes().length>0}
          ></slot>
        </div>
      </div>
    `}get controls(){return[...this.querySelectorAll(`[name]`)].filter(e=>!e.disabled)}get values(){let e={};for(let t of this.controls){let n=t.name;n&&(e[n]=typeof t.checked==`boolean`?t.checked:t.multiple&&Array.isArray(t.values)?[...t.values]:t.value??``)}return e}markClean(){this.snapshot=JSON.stringify(this.values),this.#a(!1)}reset(){let e=JSON.parse(this.snapshot||`{}`);for(let t of this.controls){let n=t.name;if(!n||!(n in e))continue;let r=e[n];typeof t.checked==`boolean`?t.checked=r===!0:t.multiple&&Array.isArray(r)?t.values=[...r]:t.value=String(r)}this.#a(!1),this.dispatchEvent(new CustomEvent(`hpu-reset`,{bubbles:!0,composed:!0}))}submit(){let e=this.controls.filter(e=>e.checkValidity&&!e.checkValidity());return e.length?(e[0].reportValidity?.(),e[0].focus(),this.dispatchEvent(new CustomEvent(`hpu-invalid`,{detail:{fields:e.map(e=>e.name)},bubbles:!0,composed:!0})),!1):(this.dispatchEvent(new CustomEvent(`hpu-submit`,{detail:{values:this.values},bubbles:!0,composed:!0})),!0)}async#t(){this.#e||(await Promise.all(this.controls.map(e=>e.updateComplete)),this.#e||(this.#e=!0,this.markClean()))}#n(e){if(e.key!==`Enter`||e.defaultPrevented||e.isComposing)return;let t=e.composedPath()[0];t?.tagName!==`INPUT`||[`button`,`checkbox`,`radio`].includes(t.type)||(e.preventDefault(),this.submit())}#r(e){let t=e.composedPath().find(e=>e instanceof HTMLElement&&e.tagName===`HPU-BUTTON`);if(!t||t.disabled)return;let n=t.type;n===`submit`?this.submit():n===`reset`&&this.reset()}#i;#a(e){e!==this.dirty&&(this.dirty=e,this.dispatchEvent(new CustomEvent(`hpu-dirty-change`,{detail:{dirty:e},bubbles:!0,composed:!0})))}};k([C({type:Boolean,reflect:!0})],Rn.prototype,`dirty`,void 0),k([w()],Rn.prototype,`snapshot`,void 0),k([w()],Rn.prototype,`hasActions`,void 0),Rn=k([O(`hpu-form`)],Rn);var zn=class extends S{constructor(...e){super(...e),this.min=``,this.gap=`4`}static{this.styles=o`
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--hpu-grid-min, 240px)), 1fr));
      gap: var(--hpu-space-4);
    }
    :host([gap='0']) {
      gap: 0;
    }
    :host([gap='1']) {
      gap: var(--hpu-space-1);
    }
    :host([gap='2']) {
      gap: var(--hpu-space-2);
    }
    :host([gap='3']) {
      gap: var(--hpu-space-3);
    }
    :host([gap='5']) {
      gap: var(--hpu-space-5);
    }
    :host([gap='6']) {
      gap: var(--hpu-space-6);
    }
  `}updated(){/^\d+(\.\d+)?(px|rem|em|ch|%|vw)$/.test(this.min)?this.style.setProperty(`--hpu-grid-min`,this.min):this.style.removeProperty(`--hpu-grid-min`)}render(){return y`<slot></slot>`}};k([C()],zn.prototype,`min`,void 0),k([C({reflect:!0})],zn.prototype,`gap`,void 0),zn=k([O(`hpu-grid`)],zn);var Bn=class extends S{constructor(...e){super(...e),this.primary=``,this.secondary=``}static{this.styles=[o`
      :host {
        display: flex;
        align-items: center;
        gap: var(--hpu-space-2);
        min-block-size: 32px;
        padding-block: var(--hpu-space-1);
        border-block-end: 1px solid var(--hpu-border);
        font-size: var(--hpu-text-sm);
        color: var(--hpu-text);
        font-family: var(--hpu-font);
      }
      :host(:last-child) {
        border-block-end: 0;
      }
      :host([hidden]) {
        display: none;
      }
      .primary {
        flex: 1;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .secondary {
        flex: none;
        max-inline-size: 50%;
        color: var(--hpu-text-muted);
        text-align: end;
        overflow-wrap: anywhere;
      }
      slot[name='icon']::slotted(*) {
        flex: none;
      }
    `,a(T.map(e=>`:host([secondary-tone='${e}']) .secondary {
          color: var(--hpu-${e}-text);
          font-weight: var(--hpu-weight-medium);
        }`).join(`
`))]}connectedCallback(){super.connectedCallback(),this.hasAttribute(`role`)||this.setAttribute(`role`,`listitem`)}render(){return y`<slot name="icon"></slot>
      <span class="primary">${this.primary}<slot></slot></span>
      <span class="secondary"><slot name="secondary">${this.secondary}</slot></span>`}};k([C()],Bn.prototype,`primary`,void 0),k([C()],Bn.prototype,`secondary`,void 0),k([C({attribute:`secondary-tone`,reflect:!0})],Bn.prototype,`secondaryTone`,void 0),Bn=k([O(`hpu-list-item`)],Bn);var Vn=class extends S{static{this.styles=o`
    :host {
      display: block;
      font-family: var(--hpu-font);
      color: var(--hpu-text);
    }
    :host([hidden]) {
      display: none;
    }
  `}connectedCallback(){super.connectedCallback(),this.hasAttribute(`role`)||this.setAttribute(`role`,`list`)}render(){return y`<slot></slot>`}};Vn=k([O(`hpu-list`)],Vn);var Hn=class extends S{constructor(...e){super(...e),this.heading=``,this.width=`xl`,this.narrow=!1}static{this.styles=o`
    :host {
      display: block;
      container-type: inline-size;
      min-block-size: 100%;
      background: var(--hpu-surface);
      color: var(--hpu-text);
      font-family: var(--hpu-font);
    }
    header {
      display: flex;
      align-items: center;
      gap: var(--hpu-space-2);
      min-block-size: 56px;
      padding-inline: var(--hpu-space-4);
      background: var(--hpu-surface-raised);
      border-block-end: 1px solid var(--hpu-border);
    }
    h1 {
      flex: 1;
      margin: 0;
      font-size: var(--hpu-text-lg);
      font-weight: var(--hpu-weight-bold);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    h1 ::slotted(img),
    h1 ::slotted(svg) {
      display: block;
      max-block-size: 40px;
      max-inline-size: 100%;
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: var(--hpu-space-2);
    }
    main {
      box-sizing: border-box;
      margin-inline: auto;
      padding: var(--hpu-space-4);
      inline-size: 100%;
      max-inline-size: var(--hpu-width-xl);
    }
    :host([width='md']) main {
      max-inline-size: var(--hpu-width-md);
    }
    :host([width='lg']) main {
      max-inline-size: var(--hpu-width-lg);
    }
    :host([width='full']) main {
      max-inline-size: var(--hpu-width-full);
    }
    @container (max-width: 480px) {
      main {
        padding: var(--hpu-space-3);
      }
    }
  `}render(){return y`
      <header>
        ${this.narrow?y`<hpu-icon-button
                .path=${rn}
                .label=${A(`page.menu`)}
                @hpu-click=${this.#e}
              ></hpu-icon-button>`:x}
        <h1><slot name="brand">${this.heading}</slot></h1>
        <div class="toolbar"><slot name="toolbar"></slot></div>
      </header>
      <main><slot></slot></main>
    `}#e(){let e=new CustomEvent(`hpu-menu-click`,{bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(e)&&this.dispatchEvent(new CustomEvent(`hass-toggle-menu`,{bubbles:!0,composed:!0}))}};k([C()],Hn.prototype,`heading`,void 0),k([C({reflect:!0})],Hn.prototype,`width`,void 0),k([C({type:Boolean,reflect:!0})],Hn.prototype,`narrow`,void 0),Hn=k([O(`hpu-page`)],Hn);var q=class extends S{constructor(...e){super(...e),this.label=``,this.value=``,this.unit=``,this.meta=``,this.icon=``,this.tone=`gray`,this.clickable=!1,this.selected=!1,this.accent=``,this.detail=``,this.hasVisual=!1,this.narrow=!1,this.tiny=!1,this.#e=0,this.#t=typeof ResizeObserver>`u`?void 0:new ResizeObserver(([e])=>{let t=e.borderBoxSize[0].inlineSize;t&&t!==this.#e&&(this.#e=t,requestAnimationFrame(()=>{this.narrow=t<192,this.tiny=t<128,this.requestUpdate()}))})}#e;#t;connectedCallback(){super.connectedCallback(),this.#t?.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.#t?.disconnect()}static{this.shadowRootOptions={...S.shadowRootOptions,delegatesFocus:!0}}static{this.styles=[E,Tt,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        display: block;
        font-family: var(--hpu-font);
      }
      /* Fill the grid cell so cards in a row share one height, whatever their content. */
      .card {
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        block-size: 100%;
        padding: var(--hpu-space-4);
        background: var(--_bg, var(--hpu-surface-raised));
        color: var(--hpu-text);
        border: var(--hpu-surface-border);
        box-shadow: var(--hpu-surface-shadow);
        border-radius: var(--hpu-radius-lg);
        text-align: start;
        font: inherit;
      }
      /* Status accent. Bars are borders, so they follow the card's radius. */
      :host {
        --_accent: var(--_c);
        --_accent-tint: var(--_tint);
        --_aw: var(--hpu-stat-accent-width, 4px);
      }
      ${a(T.map(e=>`:host([accent-tone='${e}']) { --_accent: var(--hpu-${e}); --_accent-tint: var(--hpu-${e}-tint); }`).join(`
`))}
      :host([accent~='start']) .card,
      :host([accent~='full']) .card {
        border-inline-start: var(--_aw) solid var(--_accent);
      }
      :host([accent~='end']) .card,
      :host([accent~='full']) .card {
        border-inline-end: var(--_aw) solid var(--_accent);
      }
      :host([accent~='top']) .card,
      :host([accent~='full']) .card {
        border-block-start: var(--_aw) solid var(--_accent);
      }
      :host([accent~='bottom']) .card,
      :host([accent~='full']) .card {
        border-block-end: var(--_aw) solid var(--_accent);
      }
      :host([accent~='tint']) .card {
        --_bg: var(--_accent-tint);
      }
      /* Muted text does not reach 4.5:1 on every tint (warning on dark themes): use full text. */
      :host([accent~='tint']) :is(.top, .unit, .meta),
      :host([selected]) :is(.top, .unit, .meta) {
        color: var(--hpu-text);
      }
      button.card {
        cursor: pointer;
        transition: background-color var(--hpu-duration-fast) var(--hpu-ease);
      }
      button.card:hover {
        background: color-mix(in srgb, var(--_bg, var(--hpu-surface-raised)), var(--hpu-hover));
      }
      :host([selected]) .card {
        border-color: var(--_text);
        background: var(--_tint);
      }
      .top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--hpu-space-2);
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-sm);
      }
      /* Labels break between words only; a word that does not fit is cut with an ellipsis. */
      .label {
        min-inline-size: 0;
        overflow: hidden;
        overflow-wrap: normal;
        text-overflow: ellipsis;
      }
      hpu-icon {
        color: var(--_text);
      }
      .value {
        margin-block-start: var(--hpu-space-2);
        font-size: var(--hpu-stat-value-size, var(--hpu-text-xl));
        font-weight: var(--hpu-weight-bold);
        line-height: var(--hpu-leading-tight);
      }
      .unit {
        /* Moves to the next line as a whole, never split. */
        display: inline-block;
        overflow-wrap: normal;
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-md);
        font-weight: var(--hpu-weight-regular);
      }
      .meta {
        margin-block-start: var(--hpu-space-1);
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-xs);
      }
      .detail {
        margin-block-start: var(--hpu-space-1);
        color: var(--hpu-text-muted);
        font-size: var(--hpu-text-xs);
      }
      ${a(T.map(e=>`.detail[data-tone='${e}'] { color: var(--hpu-${e}-text); }`).join(`
`))}
      .visual {
        margin-block-start: auto;
        padding-block-start: var(--hpu-space-3);
      }
      .visual:not(.filled) {
        padding-block-start: 0;
      }
      /* Compact: a dense card, about 95px tall with four lines. */
      .compact.card {
        padding: var(--hpu-space-2) var(--hpu-space-3);
      }
      .compact .top {
        justify-content: flex-start;
        gap: var(--hpu-space-1);
        font-size: var(--hpu-text-xs);
      }
      /* The icon sits left of the label. */
      .compact hpu-icon {
        order: -1;
        inline-size: var(--hpu-size-sm-icon);
        block-size: var(--hpu-size-sm-icon);
      }
      /* One line: updated() shrinks the figure (--_fit) until it fits; an ellipsis is the last resort. */
      .compact .value {
        margin-block-start: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: var(--hpu-stat-value-size, var(--_fit, var(--hpu-text-lg)));
      }
      .compact .unit {
        font-size: var(--hpu-text-sm);
      }
      .compact :is(.meta, .detail) {
        margin-block-start: 0;
      }
      /* Three to a row on a phone: one step smaller again, so that labels still fit. */
      .compact.tiny.card {
        padding-inline: calc(var(--hpu-space-2) - 2px);
      }
      .compact.tiny .top,
      .compact.tiny :is(.meta, .detail, .unit) {
        font-size: calc(var(--hpu-text-xs) - 1px);
      }
      .compact.tiny .value {
        font-size: var(--hpu-stat-value-size, var(--_fit, calc(var(--hpu-text-lg) - 2px)));
      }
      .compact .visual.filled {
        padding-block-start: var(--hpu-space-2);
      }
    `]}render(){let e=this.size===`sm`||this.size!==`md`&&this.narrow,t=e?this.tiny?`card compact tiny`:`card compact`:`card`,n=y`
      <div class="top">
        <span class="label" title=${this.label}>${this.label}</span>
        ${this.icon?y`<hpu-icon .path=${this.icon}></hpu-icon>`:x}
      </div>
      <div
        class="value"
        title=${j(e?`${this.value} ${this.unit}`.trim():void 0)}
      >
        ${this.value}${this.unit?y` <span class="unit">${this.unit}</span>`:x}
      </div>
      ${this.meta?y`<div class="meta">${this.meta}</div>`:x}
      ${this.detail?y`<div class="detail" data-tone=${j(this.detailTone)}>${this.detail}</div>`:x}
      <div class="visual ${this.hasVisual?`filled`:``}">
        <slot
          name="visual"
          @slotchange=${e=>this.hasVisual=e.target.assignedNodes().some(e=>e.nodeType===Node.ELEMENT_NODE||!!e.textContent?.trim())}
        ></slot>
      </div>
    `;return this.clickable?y`<button
          class="${t} control"
          part="card"
          type="button"
          aria-label=${j(this.accessibleLabel)}
          aria-haspopup=${j(this.haspopup)}
          aria-expanded=${j(this.expanded)}
          aria-pressed=${j(this.haspopup?void 0:this.selected?`true`:`false`)}
          @click=${this.#n}
        >
          ${n}
        </button>`:y`<div class=${t} part="card">${n}</div>`}updated(){let e=this.shadowRoot?.querySelector(`.value`);if(e&&(e.style.removeProperty(`--_fit`),this.shadowRoot?.querySelector(`.compact`)))for(let t=0;t<4&&e.scrollWidth>e.clientWidth;t++){let t=parseFloat(getComputedStyle(e).fontSize);if(t<=12)break;let n=Math.max(12,Math.floor(t*e.clientWidth/e.scrollWidth));e.style.setProperty(`--_fit`,`${n}px`)}}#n(){this.dispatchEvent(new CustomEvent(`hpu-activate`,{bubbles:!0,composed:!0}))}};k([C()],q.prototype,`label`,void 0),k([C()],q.prototype,`value`,void 0),k([C()],q.prototype,`unit`,void 0),k([C()],q.prototype,`meta`,void 0),k([C()],q.prototype,`icon`,void 0),k([C({reflect:!0})],q.prototype,`tone`,void 0),k([C({reflect:!0})],q.prototype,`size`,void 0),k([C({type:Boolean,reflect:!0})],q.prototype,`clickable`,void 0),k([C({type:Boolean,reflect:!0})],q.prototype,`selected`,void 0),k([C({reflect:!0})],q.prototype,`accent`,void 0),k([C({attribute:`accent-tone`,reflect:!0})],q.prototype,`accentTone`,void 0),k([C()],q.prototype,`detail`,void 0),k([C({attribute:`detail-tone`})],q.prototype,`detailTone`,void 0),k([C({attribute:`accessible-label`})],q.prototype,`accessibleLabel`,void 0),k([C()],q.prototype,`haspopup`,void 0),k([C()],q.prototype,`expanded`,void 0),k([w()],q.prototype,`hasVisual`,void 0),k([w()],q.prototype,`narrow`,void 0),k([w()],q.prototype,`tiny`,void 0),q=k([O(`hpu-stat-card`)],q);var Un={primary:tn,gray:tn,info:tn,success:Jt,warning:Ut,danger:Wt},Wn=1,Gn=class extends S{constructor(...e){super(...e),this.maxVisible=3,this.visible=[],this.#e=[],this.#t=new Map}#e;#t;static{this.styles=o`
    :host {
      /* Long unbroken text wraps instead of overflowing the component. */
      overflow-wrap: anywhere;
      position: fixed;
      inset-block-end: var(--hpu-space-4);
      inset-inline: var(--hpu-space-4);
      z-index: 2147483000;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--hpu-space-2);
      pointer-events: none;
      font-family: var(--hpu-font);
    }
    .toast {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: var(--hpu-space-3);
      inline-size: min(100%, 480px);
      padding: var(--hpu-space-3) var(--hpu-space-4);
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
      border: 1px solid var(--tone-border, var(--hpu-border));
      border-inline-start: 4px solid var(--tone-text, var(--hpu-border-strong));
      border-radius: var(--hpu-radius-md);
      box-shadow: var(--hpu-shadow-2);
      font-size: var(--hpu-text-sm);
      pointer-events: auto;
    }
    hpu-icon {
      color: var(--tone-text);
    }
    .message {
      flex: 1;
      min-inline-size: 0;
    }
    @media (prefers-reduced-motion: no-preference) {
      .toast {
        animation: in var(--hpu-duration) var(--hpu-ease);
      }
    }
    @keyframes in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  `}show(e){let t=e.action,n={id:Wn++,message:e.message,tone:e.tone??`info`,action:t,duration:e.duration??(t?8e3:5e3)};return this.#e.push(n),this.#n(),n.id}dismiss(e){let t=this.visible.some(t=>t.id===e);this.#i(e),this.#e=this.#e.filter(t=>t.id!==e),this.visible=this.visible.filter(t=>t.id!==e),t&&this.dispatchEvent(new CustomEvent(`hpu-dismiss`,{detail:{id:e},bubbles:!0,composed:!0})),this.#n()}render(){return y`${this.visible.map(e=>y`<div
        class="toast"
        role=${e.tone===`danger`||e.tone===`warning`?`alert`:`status`}
        style="--tone-text:var(--hpu-${e.tone}-text);--tone-border:var(--hpu-${e.tone}-border)"
        @mouseenter=${()=>this.#i(e.id)}
        @mouseleave=${()=>this.#r(e)}
        @focusin=${()=>this.#i(e.id)}
        @focusout=${()=>this.#r(e)}
      >
        <hpu-icon .path=${Un[e.tone]}></hpu-icon>
        <span class="message">${e.message}</span>
        ${e.action?y`<hpu-button variant="text" size="sm" @hpu-click=${()=>this.#a(e)}
                >${e.action.label}</hpu-button
              >`:x}
        <hpu-icon-button
          .path=${Qt}
          .label=${A(`common.dismiss`)}
          size="sm"
          @hpu-click=${()=>this.dismiss(e.id)}
        ></hpu-icon-button>
      </div>`)}`}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`region`),this.setAttribute(`aria-label`,A(`toast.region`))}disconnectedCallback(){super.disconnectedCallback(),this.#t.forEach(e=>clearTimeout(e)),this.#t.clear()}#n(){for(;this.visible.length<this.maxVisible&&this.#e.length;){let e=this.#e.shift();this.visible=[...this.visible,e],this.#r(e)}}#r(e){this.#i(e.id),e.duration>0&&this.#t.set(e.id,setTimeout(()=>this.dismiss(e.id),e.duration))}#i(e){let t=this.#t.get(e);t!==void 0&&clearTimeout(t),this.#t.delete(e)}#a(e){e.action?.onAction(),this.dispatchEvent(new CustomEvent(`hpu-action`,{detail:{id:e.id},bubbles:!0,composed:!0})),this.dismiss(e.id)}};k([C({type:Number,attribute:`max-visible`})],Gn.prototype,`maxVisible`,void 0),k([w()],Gn.prototype,`visible`,void 0),Gn=k([O(`hpu-toast`)],Gn);var Kn=new WeakMap;function qn(e){let{host:t=document.body,...n}=e,r=Kn.get(t);return r?.isConnected&&r.parentNode===t||(r=document.createElement(`hpu-toast`),t.append(r),Kn.set(t,r)),r.show(n)}function Jn(e,t){let n=t?.darkMode===!0;n&&e.dataset.theme!==`dark`?e.dataset.theme=`dark`:!n&&`theme`in e.dataset&&delete e.dataset.theme;let r=e.style.getPropertyValue(`--hpu-tone-text-lightness`)!==``;if(n&&!r)for(let[t,n]of Object.entries(Ct()))e.style.setProperty(t,n);else if(!n&&r)for(let t of Object.keys(Ct()))e.style.removeProperty(t);return n}function Yn(e,t){return t?{...e,config_entry_id:t}:e}async function Xn(e,t){return e.connection.sendMessagePromise(Yn({type:`ready_home/settings`},t))}async function Zn(e,t,n){return e.connection.subscribeMessage(t,Yn({type:`ready_home/subscribe`},n))}async function Qn(e,t){return e.connection.sendMessagePromise({type:`ready_home/barcode/lookup`,barcode:t})}function $n(e){let t=e?.households;return Array.isArray(t)?t.filter(e=>!!e&&typeof e.config_entry_id==`string`&&typeof e.name==`string`):null}async function er(e){return $n(await e.connection.sendMessagePromise({type:`ready_home/households/list`}))}async function tr(e,t){return e.connection.subscribeMessage(e=>{let n=$n(e);n&&t(n)},{type:`ready_home/households/subscribe`})}var nr=`ready_home`,rr=50;function ir(e){let t=e??{};return{household:typeof t.household==`string`&&t.household?t.household:null,seen:Array.isArray(t.seen)?[...new Set(t.seen.filter(e=>typeof e==`string`&&!!e))].slice(0,rr):[]}}async function ar(e){try{return ir((await e.connection.sendMessagePromise({type:`frontend/get_user_data`,key:nr}))?.value)}catch{return{household:null,seen:[]}}}async function or(e,t,n=[]){try{return await e.connection.sendMessagePromise({type:`frontend/set_user_data`,key:nr,value:{...t?{household:t}:{},seen:n.slice(0,rr)}}),!0}catch{return!1}}async function sr(e,t,n){return e.connection.sendMessagePromise(Yn({type:`ready_home/wizard/preview`,answers:t},n))}async function cr(e,t,n,r,i){return e.connection.sendMessagePromise(Yn({type:`ready_home/wizard/apply`,answers:t,selected:n,ignored:r},i))}async function lr(e,t){await e.connection.sendMessagePromise(Yn({type:`ready_home/wizard/complete`},t))}function ur(e){return e[0]?.config_entry_id??null}function dr(e,t){return t!=null&&e.some(e=>e.config_entry_id===t)}function fr(e,t,n=null){return dr(e,n)?n:dr(e,t)?t:ur(e)}function pr(e,t){let n=e.filter(e=>e.setup_pending===!0&&!t.includes(e.config_entry_id));return n[n.length-1]?.config_entry_id??null}function mr(e,t){return t.filter(t=>dr(e,t))}function hr(e,t){let n=e.filter(e=>e.setup_pending===!0).map(e=>e.config_entry_id);return mr(e,[...new Set([...t,...n])])}var gr=`/config/integrations/integration/ready_home`;function _r(e,t,n){if(e===`OTHER`)return n;try{return new Intl.DisplayNames([t],{type:`region`}).of(e)??e}catch{return e}}function vr(e,t){let n=e._canWrite(),r=e._settings?.country;return y`<div class="settings-help">
    <p class="field-hint">${e._t(`settings_help.${t}`)}</p>
    ${r?y`<p class="field-hint settings-help-country">
          ${e._t(`settings_help.country`,{country:_r(r,e.hass?.language??`en`,e._t(`settings_help.country_other`))})}
        </p>`:``}
    ${n?y`<p class="field-hint">
          <a class="settings-help-link" href=${gr}>${e._t(`settings_help.link`)}</a>
        </p>`:y`<p class="field-hint settings-help-admin">${e._t(`settings_help.admin_only`)}</p>`}
  </div>`}var yr=400,br=120;function xr(e){if(e.phone)return`row`;if(e.width<=0)return`header`;let t=yr+br*e.buttons;return e.width>=t?`header`:`row`}function Sr(e,t,n){let r=e.loaded===!1?n(`switcher.option_unavailable`,{name:e.name}):e.name;return e.country?`${r} · ${_r(e.country,t,n(`settings_help.country_other`))}`:r}function Cr(e){let{households:t,activeId:n}=e;if(t.length<2)return x;let r=t.find(e=>e.config_entry_id===n);return y`
    <div class="household-switcher ${e.compact?`compact`:``}">
      <hpu-select
        class="household-select"
        size=${e.compact?`sm`:`md`}
        title=${r?Sr(r,e.language,e.t):``}
        hide-label
        label=${e.t(`switcher.label`)}
        .options=${t.map(t=>({value:t.config_entry_id,label:Sr(t,e.language,e.t)}))}
        .value=${n??``}
        @hpu-change=${t=>{let r=t.detail?.value;r&&r!==n&&e.onChange(r)}}
      ></hpu-select>
    </div>
  `}var wr=new Set([`ean_13`,`ean_8`,`upc_a`,`upc_e`,`code_128`]);function Tr(e,t){let n=e=>Math.round(e*1e4)/1e4;return e===`gram`&&t.calories_per_100g!=null?n(t.calories_per_100g/100):e===`kilogram`&&t.calories_per_100g!=null?n(t.calories_per_100g*10):e===`milliliter`&&t.calories_per_100ml!=null?n(t.calories_per_100ml/100):e===`liter`&&t.calories_per_100ml!=null?n(t.calories_per_100ml*10):null}function Er(e,t){return wr.has(e)?!0:/^\d{8,14}$/.test(t.trim())}function Dr(e){return!!e.auth?.external?.config?.hasBarCodeScanner}function Or(e,t){let n=e.auth?.external;if(!n?.config?.hasBarCodeScanner)return{done:Promise.reject(Error(`No companion barcode scanner`)),abort:()=>{}};let r=!1,i,a=new Promise(e=>{i=e}),o=n.receiveMessage,s=e=>{if(!r){r=!0;try{n.fireMessage({type:`bar_code/close`})}catch{}finally{n.receiveMessage=o}i(e)}};return n.receiveMessage=e=>{let r=e;if(r?.type===`command`&&r.command===`bar_code/scan_result`){r.id!=null&&n.fireMessage({id:r.id,type:`result`,success:!0,result:null});let e=String(r.payload?.rawValue??``).trim(),i=String(r.payload?.format??`unknown`);if(e&&Er(i,e)){s(e);return}n.fireMessage({type:`bar_code/notify`,payload:{message:t?.rejectMessage??`Not a product barcode — try an EAN/UPC code`}})}else r?.type===`command`&&r.command===`bar_code/aborted`?(r.id!=null&&n.fireMessage({id:r.id,type:`result`,success:!0,result:null}),s(null)):o.call(n,e)},n.fireMessage({type:`bar_code/scan`,payload:{title:t?.title??`Scan barcode`,description:t?.description??`Point the camera at a product barcode`,alternative_option_label:t?.alternativeOptionLabel??`Enter manually`}}),{done:a,abort:()=>s(null)}}function kr(e,t,n=`Food`){let r={...e},i=[t.brand,t.name].filter(Boolean).join(` `).trim();if(!(r.name||``).trim()&&i&&(r.name=i),(r.category||``).trim()||(r.category=n),!(r.contents_per_unit||``).trim()&&t.contents_per_unit!=null&&(r.contents_per_unit=String(t.contents_per_unit)),(r.contents_unit||``).trim()||(r.contents_unit=t.contents_unit?.trim()||`gram`),!(r.calories_per_content||``).trim()){let e=Tr(r.contents_unit,t);e!=null&&(r.calories_per_content=String(e))}return r}function Ar(e){if(typeof e==`object`&&e){let t=e;if(t.code===`not_found`)return!0;let n=typeof t.message==`string`?t.message.toLowerCase():``;if(n.includes(`product not found`)||n.includes(`not found`))return!0}return!!(typeof e==`string`&&/not found/i.test(e))}var jr=`No product found for this barcode.`;function Mr(e,t){let n=e.trim().toLowerCase();return!n||!t?`none`:(t.water_categories??[]).some(e=>e.trim().toLowerCase()===n)?`water`:(t.food_categories??[]).some(e=>e.trim().toLowerCase()===n)?`food`:(t.pet_food_categories??[]).some(e=>e.trim().toLowerCase()===n)?`pet_food`:`none`}function Nr(e){return e===`food`||e===`none`}function Pr(e){let t=!1,n=``;for(let r of e)r>=`0`&&r<=`9`?n+=r:r!==`,`&&r!==`.`||t||(t=!0,n+=r);return n}function J(e){let t=String(e??``).trim();return/^(\d+([.,]\d*)?|[.,]\d+)$/.test(t)?Number(t.replace(`,`,`.`)):NaN}function Fr(e){let t=Number(e);return Number.isNaN(t)?`—`:Math.abs(t-Math.round(t))<.05?String(Math.round(t)):String(Math.round(t*100)/100)}function Ir(e,t){return t===`liter`?e:t===`milliliter`?e/1e3:null}function Lr(e){if(e.contents_per_unit!=null&&e.contents_unit){let t=Ir(e.contents_per_unit,e.contents_unit);if(t!=null)return e.quantity*t}return e.unit===`liter`?e.quantity:e.unit===`milliliter`?e.quantity/1e3:e.liters_per_unit==null?null:e.quantity*e.liters_per_unit}function Rr(e,t){return t===`gram`?e:t===`kilogram`?e*1e3:null}function zr(e){if(e.contents_per_unit!=null&&e.contents_unit){let t=Rr(e.contents_per_unit,e.contents_unit);if(t!=null)return e.quantity*t}return e.unit===`gram`?e.quantity:e.unit===`kilogram`?e.quantity*1e3:null}function Br(e){return e.contents_per_unit!=null&&e.calories_per_content!=null?e.quantity*e.contents_per_unit*e.calories_per_content:e.calories_per_unit==null?null:e.quantity*e.calories_per_unit}function Vr(e,t){if(t===`food`){let t=Br(e);return t==null?``:`${Fr(t)} kcal`}if(t===`water`){let t=Lr(e);return t==null?``:`${Fr(t)} L`}if(t===`pet_food`){let t=zr(e);return t==null?``:`${Fr(t)} g`}let n=[],r=Br(e);r!=null&&n.push(`${Fr(r)} kcal`);let i=Lr(e);return i!=null&&n.push(`${Fr(i)} L`),n.join(` · `)}function Hr(e,t){let n={},r=t.contents_per_unit.trim(),i=t.contents_unit.trim(),a=t.calories_per_content.trim(),o=J(r),s=J(a);if(e===`food`||e===`water`||e===`pet_food`)(r===``||Number.isNaN(o)||o<=0)&&(n.contents_per_unit=`Contents per unit is required`),i?e===`water`&&i!==`liter`&&i!==`milliliter`?n.contents_unit=`Water contents must be liter or milliliter`:e===`pet_food`&&i!==`gram`&&i!==`kilogram`&&(n.contents_unit=`Pet food contents must be gram or kilogram`):n.contents_unit=`Contents unit is required`;else{let e=r!==``,t=!!i;(e||t)&&((!e||Number.isNaN(o)||o<=0)&&(n.contents_per_unit=`Enter contents per unit or clear both fields`),t||(n.contents_unit=`Select a contents unit or clear both fields`))}return e===`food`?(a===``||Number.isNaN(s)||s<0)&&(n.calories_per_content=`Calories per contents unit is required`):e===`none`&&a!==``&&(Number.isNaN(s)||s<0)&&(n.calories_per_content=`Enter a valid calorie value`),n}function Ur(e,t){let n={},r=t.contents_per_unit.trim(),i=t.contents_unit.trim(),a=t.calories_per_content.trim();return e===`water`||e===`pet_food`?(n.contents_per_unit=J(r),n.contents_unit=i,n.calories_per_content=null,n.calories_per_unit=null,n):e===`food`?(n.contents_per_unit=J(r),n.contents_unit=i,n.calories_per_content=J(a),n):(r&&i?(n.contents_per_unit=J(r),n.contents_unit=i):(n.contents_per_unit=null,n.contents_unit=null,n.liters_per_unit=null),a?n.calories_per_content=J(a):(n.calories_per_content=null,n.calories_per_unit=null),n)}function Wr(e,t){return t?t.expired.some(t=>t.id===e.id)?`expired`:t.within_urgent.some(t=>t.id===e.id)?`urgent`:t.within_expiring.some(t=>t.id===e.id)?`expiring`:t.low_stock.some(t=>t.id===e.id)?`low`:``:``}function Gr(e,t,n,r){let i=[...e],a=r.search.trim().toLowerCase();a&&(i=i.filter(e=>e.name.toLowerCase().includes(a)||e.location.toLowerCase().includes(a)||e.category.toLowerCase().includes(a)||(e.barcode||``).toLowerCase().includes(a)||(e.notes||``).toLowerCase().includes(a))),r.filterLocation&&(i=i.filter(e=>e.location.toLowerCase()===r.filterLocation.toLowerCase())),r.filterCategory&&(i=i.filter(e=>e.category.toLowerCase()===r.filterCategory.toLowerCase())),r.filterReadiness&&(i=i.filter(e=>Mr(e.category,n)===r.filterReadiness));let o=(Array.isArray(r.filterStatus)?r.filterStatus:[r.filterStatus]).filter(e=>e&&e!==`all`);if(o.length){let e=new Set;for(let n of o)n===`expired`?t?.expired.forEach(t=>e.add(t.id)):n===`expiring`?(t?.within_urgent.forEach(t=>e.add(t.id)),t?.within_expiring.forEach(t=>e.add(t.id))):n===`low_stock`&&t?.low_stock.forEach(t=>e.add(t.id));i=i.filter(t=>e.has(t.id))}return i.sort((e,t)=>r.sort===`quantity`?e.quantity-t.quantity:r.sort===`expiry`?(e.expiry_date||`9999`).localeCompare(t.expiry_date||`9999`):e.name.localeCompare(t.name)),i}function Kr(e,t=``){let n=new Set,r=[];for(let i of[...e,t]){let e=i?.trim();if(!e)continue;let t=e.toLowerCase();n.has(t)||(n.add(t),r.push(e))}return r.sort((e,t)=>e.localeCompare(t,void 0,{sensitivity:`base`})),r}function qr(e){if(!e.canWrite)return{buttons:[],menu:[]};let t=[`scan`,`add_from_template`];return e.hasRestockList&&t.push(`push_restock`),e.narrow?{buttons:[`add_item`],menu:t}:{buttons:[...t,`add_item`],menu:[]}}var Jr={"status.expired":`Expired`,"status.urgent":`Urgent`,"status.expiring":`Expiring`,"status.low":`Low stock`,"action.open_menu":`Open menu`,"action.more":`More actions`,"action.inventory":`Inventory`,"action.scan":`Scan`,"action.add_item":`Add item`,"action.add_from_template":`Add from template`,"action.push_restock":`Push restock list`,"action.close":`Close`,"action.save":`Save`,"action.cancel":`Cancel`,"action.delete":`Delete`,"action.lookup":`Lookup`,"action.edit":`Edit`,"stat.readiness":`Readiness`,"stat.water":`Water`,"stat.food":`Food`,"stat.pet_food":`Pet food`,"stat.completeness":`Completeness`,"completeness.title":`Completeness`,"readiness.title":`Readiness`,"readiness.open":`Explain readiness`,"readiness.explain":`Readiness shows how long your household could manage on the water, food and pet food in stock, compared with your target number of days. The total is the lowest of the three. Checklist items such as first aid are not counted here; see Completeness.`,"readiness.example":`Example: with 100% water and food but no first aid kit, readiness is 100% while completeness is lower.`,"completeness.explain":`Completeness shows how many checklist items are in stock at the desired quantity and not expired. Checklist items have a desired quantity and are not food, water or pet food. See Readiness for how long your supplies last.`,"completeness.example":`Example: 4 of 5 first aid items in stock gives 80% for that category.`,"completeness.open":`Show what is missing from completeness`,"completeness.overall":`Overall`,"completeness.all_complete":`Everything is complete.`,"completeness.category_complete":`Complete`,"completeness.expired":`expired`,"completeness.stock":`{quantity} of {desired}`,"settings_help.water":`Change this under Configure → Readiness targets and Configure → Pets in the Ready Home integration.`,"settings_help.food":`Change people and calories under Configure → Readiness targets in the Ready Home integration.`,"settings_help.pet_food":`Change food per pet (grams per day) under Configure → Pets in the Ready Home integration.`,"settings_help.readiness":`Set the number of days under Configure → Readiness targets → Duration in the Ready Home integration.`,"settings_help.completeness":`Set the desired quantity per item (Edit). Set which categories count as food, water or pet food under Configure → Locations and categories.`,"settings_help.country":`Country of this household: {country}. Change it under Configure → Household in the Ready Home integration.`,"settings_help.country_other":`Other`,"settings_help.link":`Open the Ready Home integration`,"settings_help.admin_only":`Only a Home Assistant administrator can change these settings.`,"household.food_title":`Food needs`,"household.pet_food_title":`Pet food needs`,"household.water_title":`Water needs`,"household.open_water":`Show water needs of the household`,"household.water_per_day":`Water per day`,"household.open_food":`Show food needs of the household`,"household.open_pet_food":`Show pet food needs`,"household.pet":`Pet`,"household.food_per_day":`Food per day`,"household.not_configured":`No household is set up yet.`,"household.category":`Category`,"household.count":`People`,"household.per_person":`Per person per day`,"household.subtotal":`Subtotal per day`,"household.total_per_day":`Total per day`,"household.total_period":`Total for {days} days`,"household.adults":`Adults (18–69)`,"household.children":`Children (4–17)`,"household.babies_toddlers":`Babies and toddlers (0–3)`,"household.seniors":`Seniors (70+)`,"household.pets":`Pets`,"household.pet_food_period":`Pet food for {days} days`,"stat.hours_suffix":`h`,"filter.search_placeholder":`Search inventory`,"filter.all_status":`All statuses`,"filter.all_location":`All locations`,"filter.all_category":`All categories`,"filter.all_readiness":`All readiness`,"filter.readiness_food":`Food`,"filter.readiness_water":`Water`,"filter.readiness_pet_food":`Pet food`,"filter.readiness_none":`Other`,"filter.sort":`Sort`,"filter.status_label":`Status`,"filter.readiness_label":`Readiness`,"empty.inventory":`No items yet. Add your first supply.`,"empty.filtered":`No items match these filters.`,"dialog.add_title":`Add item`,"dialog.edit_title":`Edit item`,"dialog.template_title":`Add from template`,"field.name":`Name`,"field.quantity":`Quantity`,"field.desired":`Desired`,"field.unit":`Unit`,"field.location":`Location`,"field.category":`Category`,"field.priority":`Priority`,"field.expiry":`Expiry`,"field.notes":`Notes`,"field.barcode":`Barcode`,"field.contents":`Contents per unit`,"field.contents_unit":`Contents unit`,"field.calories":`Calories per contents unit`,"priority.essential":`Essential`,"priority.important":`Important`,"priority.optional":`Optional`,"hint.measure_readiness":`These fields count toward readiness.`,"companion.scan_needed":`Scanning needs the Home Assistant Companion app. Enter the barcode and tap Lookup.`,"template.skip_existing":`Items you already have are left out. Ignored items stay hidden.`,"template.items":`items`,"template.ignore":`Ignore`,"template.restore":`Restore`,"template.show_ignored":`Show ignored ({n})`,"template.hide_ignored":`Hide ignored ({n})`,"template.to_add":`{n} to add`,"template.none_missing":`Nothing missing: all items are already in your inventory.`,"template.select_all":`Select all`,"template.add_selected":`Add missing items ({n})`,"template.added_result":`Added {added}, skipped {skipped}.`,"wizard.title":`Set up your household`,"wizard.skip":`Skip: start from scratch`,"wizard.continue":`Continue`,"wizard.back":`Back`,"wizard.next":`Next`,"wizard.finish":`Finish setup ({n} items)`,"wizard.step":`Step {n} of {total}`,"wizard.stepper_label":`Setup progress`,"wizard.step_people":`People`,"wizard.step_duration":`Duration`,"wizard.step_pets":`Pets`,"wizard.step_items":`Items`,"wizard.step_review":`Review`,"wizard.step_done":`done`,"wizard.step_compact":`Step {n} of {total} · {label}`,"wizard.add_context":`Based on your household: {summary}. Change this in the settings.`,"wizard.add_context_none":`No people are saved for this household yet, so 2 adults are assumed. Change this in the settings.`,"wizard.ctx_adults_one":`{n} adult`,"wizard.ctx_adults_other":`{n} adults`,"wizard.ctx_children_one":`{n} child`,"wizard.ctx_children_other":`{n} children`,"wizard.ctx_babies_toddlers_one":`{n} baby or toddler`,"wizard.ctx_babies_toddlers_other":`{n} babies or toddlers`,"wizard.ctx_seniors_one":`{n} senior`,"wizard.ctx_seniors_other":`{n} seniors`,"wizard.ctx_days_one":`{n} day`,"wizard.ctx_days_other":`{n} days`,"wizard.ctx_pets_one":`{n} pet`,"wizard.ctx_pets_other":`{n} pets`,"wizard.intro_title":`Welcome to your new household`,"wizard.intro_text":`Answer a few questions to get a starting set of supplies. You can change everything afterwards.`,"wizard.intro_skip_hint":`Or skip and start with an empty inventory. The wizard will not come back.`,"wizard.people_title":`Who lives here?`,"wizard.people_hint":`Number of people per age group.`,"wizard.duration_title":`How long do you want to be prepared for?`,"wizard.duration_72":`3 days`,"wizard.duration_168":`1 week`,"wizard.duration_336":`2 weeks`,"wizard.duration_720":`1 month`,"wizard.duration_custom":`Custom`,"wizard.duration_custom_label":`Number of days`,"wizard.duration_note":`72 hours is the official Dutch and EU minimum; longer is optional.`,"wizard.pets_title":`Pets`,"wizard.pets_hint":`Add each pet with its food and water per day. Leave empty if you have none.`,"wizard.pets_none":`No pets added.`,"wizard.pet_add":`Add a pet`,"wizard.pet_remove":`Remove`,"wizard.pet_name":`Name`,"wizard.pet_type":`Type (optional)`,"wizard.pet_food":`Food per day (grams)`,"wizard.pet_water":`Water per day (litres)`,"wizard.pet_water_hint":`Official advice: about 50 ml per kg body weight per day.`,"wizard.items_title":`Minimum set`,"wizard.loading":`Working out suggestions…`,"wizard.retry":`Try again`,"wizard.existing_note":`Left out because you already have them: {n}.`,"wizard.listed_by":`Listed by:`,"wizard.no_source":`Our own suggestion; no public source lists it.`,"wizard.basis_official":`Official advice`,"wizard.basis_suggestion":`Our suggestion`,"wizard.basis_official_hint":`A public source states this quantity.`,"wizard.basis_suggestion_hint":`The quantity is our suggestion. Change it freely.`,"wizard.sources_link":`Where do these suggestions come from?`,"wizard.review_title":`Review`,"wizard.review_household":`{people} people, {days} days.`,"wizard.review_pets":`{n} pet(s).`,"wizard.review_items":`{n} items will be added with zero stock.`,"wizard.review_ignored":`{n} will be ignored and not suggested again.`,"wizard.review_footer":`Quantities marked 'Our suggestion' are ours; adjust them freely. Generic guidance, not medical advice.`,"wizard.review_reminder":`Check your kit every 6 months.`,"wizard.first_saves":`Finishing saves these answers as the settings of this household.`,"wizard.error_count":`Enter whole numbers from 0 to 50.`,"wizard.error_people":`Enter at least one person.`,"wizard.error_duration":`Choose a number of days between 1 and 365.`,"wizard.error_pet_name":`Enter a name.`,"wizard.error_amount":`Enter a number, 0 or more.`,"wizard.error_unauthorized":`Only a Home Assistant administrator can do this.`,"wizard.error_invalid":`Some answers were not accepted. Go back and check them.`,"wizard.error_full":`The inventory would exceed 2000 items. Nothing was changed. Ignore some suggestions or remove items, then try again.`,"wizard.error_apply":`Could not add the items. Nothing was changed; try again.`,"wizard.error_generic":`Something went wrong: {message}`,"wizard.pending_title":`Setup is not finished`,"wizard.pending_notice":`Ask an administrator to finish setting up this household.`,"confirm.remove_title":`Remove item`,"confirm.remove_message":`Remove “{name}”?`,"action.remove":`Remove`,"toast.saved":`Saved “{name}”`,"toast.removed":`Removed “{name}”`,"toast.restock_pushed":`Restock list sent`,"switcher.label":`Household`,"switcher.option_unavailable":`{name} (not available)`,"error.generic":`Something went wrong`},Yr={"status.expired":`Verlopen`,"status.urgent":`Urgent`,"status.expiring":`Bijna verlopen`,"status.low":`Lage voorraad`,"action.open_menu":`Menu openen`,"action.more":`Meer acties`,"action.inventory":`Voorraad`,"action.scan":`Scannen`,"action.add_item":`Item toevoegen`,"action.add_from_template":`Uit sjabloon`,"action.push_restock":`Aanvullijst sturen`,"action.close":`Sluiten`,"action.save":`Opslaan`,"action.cancel":`Annuleren`,"action.delete":`Verwijderen`,"action.lookup":`Opzoeken`,"action.edit":`Bewerken`,"stat.readiness":`Paraatheid`,"stat.water":`Water`,"stat.food":`Voedsel`,"stat.pet_food":`Huisdiervoer`,"stat.completeness":`Compleetheid`,"completeness.title":`Compleetheid`,"readiness.title":`Paraatheid`,"readiness.open":`Uitleg over paraatheid`,"readiness.explain":`Paraatheid laat zien hoe lang je huishouden toekan met het water, voedsel en huisdiervoer dat je op voorraad hebt, vergeleken met je doel in dagen. Het totaal is het laagste van de drie. Checklist-items zoals EHBO tellen hier niet mee; zie Compleetheid.`,"readiness.example":`Voorbeeld: met 100% water en voedsel maar zonder EHBO-set is de paraatheid 100% en de compleetheid lager.`,"completeness.explain":`Compleetheid laat zien hoeveel checklist-items op voorraad zijn in de gewenste hoeveelheid en niet verlopen zijn. Checklist-items hebben een gewenste hoeveelheid en zijn geen voedsel, water of huisdiervoer. Bij Paraatheid zie je hoe lang je voorraad meegaat.`,"completeness.example":`Voorbeeld: 4 van de 5 EHBO-items op voorraad geeft 80% voor die categorie.`,"completeness.open":`Toon wat er ontbreekt voor compleetheid`,"completeness.overall":`Totaal`,"completeness.all_complete":`Alles is compleet.`,"completeness.category_complete":`Compleet`,"completeness.expired":`verlopen`,"completeness.stock":`{quantity} van {desired}`,"settings_help.water":`Wijzig dit via Configureren → Paraatheidsdoelen en Configureren → Huisdieren in de Ready Home-integratie.`,"settings_help.food":`Wijzig personen en calorieën via Configureren → Paraatheidsdoelen in de Ready Home-integratie.`,"settings_help.pet_food":`Wijzig voer per huisdier (gram per dag) via Configureren → Huisdieren in de Ready Home-integratie.`,"settings_help.readiness":`Stel het aantal dagen in via Configureren → Paraatheidsdoelen → Duur in de Ready Home-integratie.`,"settings_help.completeness":`Stel de gewenste hoeveelheid per item in (Bewerken). Welke categorieën als voedsel, water of huisdiervoer tellen, stel je in via Configureren → Locaties en categorieën.`,"settings_help.country":`Land van dit huishouden: {country}. Wijzig het via Configureren → Huishouden in de Ready Home-integratie.`,"settings_help.country_other":`Anders`,"settings_help.link":`Open de Ready Home-integratie`,"settings_help.admin_only":`Alleen een Home Assistant-beheerder kan deze instellingen wijzigen.`,"household.food_title":`Voedselbehoefte`,"household.pet_food_title":`Huisdiervoerbehoefte`,"household.water_title":`Waterbehoefte`,"household.open_water":`Toon de waterbehoefte van het huishouden`,"household.water_per_day":`Water per dag`,"household.open_food":`Toon de voedselbehoefte van het huishouden`,"household.open_pet_food":`Toon de huisdiervoerbehoefte`,"household.pet":`Huisdier`,"household.food_per_day":`Voer per dag`,"household.not_configured":`Er is nog geen huishouden ingesteld.`,"household.category":`Categorie`,"household.count":`Personen`,"household.per_person":`Per persoon per dag`,"household.subtotal":`Subtotaal per dag`,"household.total_per_day":`Totaal per dag`,"household.total_period":`Totaal voor {days} dagen`,"household.adults":`Volwassenen (18–69)`,"household.children":`Kinderen (4–17)`,"household.babies_toddlers":`Baby’s en peuters (0–3)`,"household.seniors":`Ouderen (70+)`,"household.pets":`Huisdieren`,"household.pet_food_period":`Huisdiervoer voor {days} dagen`,"stat.hours_suffix":`u`,"filter.search_placeholder":`Zoek in voorraad`,"filter.all_status":`Alle statussen`,"filter.all_location":`Alle locaties`,"filter.all_category":`Alle categorieën`,"filter.all_readiness":`Alle paraatheid`,"filter.readiness_food":`Voedsel`,"filter.readiness_water":`Water`,"filter.readiness_pet_food":`Huisdiervoer`,"filter.readiness_none":`Overig`,"filter.sort":`Sorteren`,"filter.status_label":`Status`,"filter.readiness_label":`Paraatheid`,"empty.inventory":`Nog geen items. Voeg je eerste voorraad toe.`,"empty.filtered":`Geen items matchen deze filters.`,"dialog.add_title":`Item toevoegen`,"dialog.edit_title":`Item bewerken`,"dialog.template_title":`Uit sjabloon toevoegen`,"field.name":`Naam`,"field.quantity":`Hoeveelheid`,"field.desired":`Gewenst`,"field.unit":`Eenheid`,"field.location":`Locatie`,"field.category":`Categorie`,"field.priority":`Prioriteit`,"field.expiry":`Houdbaarheidsdatum`,"field.notes":`Notities`,"field.barcode":`Barcode`,"field.contents":`Inhoud per eenheid`,"field.contents_unit":`Inhoudseenheid`,"field.calories":`Calorieën per inhoudseenheid`,"priority.essential":`Essentieel`,"priority.important":`Belangrijk`,"priority.optional":`Optioneel`,"hint.measure_readiness":`Deze velden tellen mee voor paraatheid.`,"companion.scan_needed":`Scannen vereist de Home Assistant Companion-app. Voer de barcode in en tik op Opzoeken.`,"template.skip_existing":`Items die je al hebt blijven weg. Genegeerde items blijven verborgen.`,"template.items":`items`,"template.ignore":`Negeren`,"template.restore":`Herstellen`,"template.show_ignored":`Genegeerd tonen ({n})`,"template.hide_ignored":`Genegeerd verbergen ({n})`,"template.to_add":`{n} toe te voegen`,"template.none_missing":`Niets ontbreekt: alle items staan al in je inventaris.`,"template.select_all":`Alles selecteren`,"template.add_selected":`Ontbrekende items toevoegen ({n})`,"template.added_result":`{added} toegevoegd, {skipped} overgeslagen.`,"wizard.title":`Stel je huishouden in`,"wizard.skip":`Overslaan: begin met een lege lijst`,"wizard.continue":`Doorgaan`,"wizard.back":`Terug`,"wizard.next":`Volgende`,"wizard.finish":`Instellen afronden ({n} items)`,"wizard.step":`Stap {n} van {total}`,"wizard.stepper_label":`Voortgang`,"wizard.step_people":`Personen`,"wizard.step_duration":`Duur`,"wizard.step_pets":`Huisdieren`,"wizard.step_items":`Voorraad`,"wizard.step_review":`Controle`,"wizard.step_done":`klaar`,"wizard.step_compact":`Stap {n} van {total} · {label}`,"wizard.add_context":`Gebaseerd op je huishouden: {summary}. Pas dit aan in de instellingen.`,"wizard.add_context_none":`Er zijn nog geen personen opgeslagen voor dit huishouden, dus we gaan uit van 2 volwassenen. Pas dit aan in de instellingen.`,"wizard.ctx_adults_one":`{n} volwassene`,"wizard.ctx_adults_other":`{n} volwassenen`,"wizard.ctx_children_one":`{n} kind`,"wizard.ctx_children_other":`{n} kinderen`,"wizard.ctx_babies_toddlers_one":`{n} baby of peuter`,"wizard.ctx_babies_toddlers_other":`{n} baby’s of peuters`,"wizard.ctx_seniors_one":`{n} oudere`,"wizard.ctx_seniors_other":`{n} ouderen`,"wizard.ctx_days_one":`{n} dag`,"wizard.ctx_days_other":`{n} dagen`,"wizard.ctx_pets_one":`{n} huisdier`,"wizard.ctx_pets_other":`{n} huisdieren`,"wizard.intro_title":`Welkom bij je nieuwe huishouden`,"wizard.intro_text":`Beantwoord een paar vragen en krijg een startset voorraad. Daarna kun je alles aanpassen.`,"wizard.intro_skip_hint":`Of sla over en begin met een lege inventaris. De wizard komt dan niet terug.`,"wizard.people_title":`Wie wonen hier?`,"wizard.people_hint":`Aantal personen per leeftijdsgroep.`,"wizard.duration_title":`Hoe lang wil je voorbereid zijn?`,"wizard.duration_72":`3 dagen`,"wizard.duration_168":`1 week`,"wizard.duration_336":`2 weken`,"wizard.duration_720":`1 maand`,"wizard.duration_custom":`Eigen keuze`,"wizard.duration_custom_label":`Aantal dagen`,"wizard.duration_note":`72 uur is het officiële Nederlandse en Europese minimum; langer is optioneel.`,"wizard.pets_title":`Huisdieren`,"wizard.pets_hint":`Voeg elk huisdier toe met voer en water per dag. Laat leeg als je geen huisdieren hebt.`,"wizard.pets_none":`Geen huisdieren toegevoegd.`,"wizard.pet_add":`Huisdier toevoegen`,"wizard.pet_remove":`Verwijderen`,"wizard.pet_name":`Naam`,"wizard.pet_type":`Soort (optioneel)`,"wizard.pet_food":`Voer per dag (gram)`,"wizard.pet_water":`Water per dag (liter)`,"wizard.pet_water_hint":`Officieel advies: ongeveer 50 ml per kg lichaamsgewicht per dag.`,"wizard.items_title":`Minimale set`,"wizard.loading":`Suggesties worden berekend…`,"wizard.retry":`Opnieuw proberen`,"wizard.existing_note":`Weggelaten omdat je ze al hebt: {n}.`,"wizard.listed_by":`Genoemd door:`,"wizard.no_source":`Onze eigen suggestie; geen openbare bron noemt dit.`,"wizard.basis_official":`Officieel advies`,"wizard.basis_suggestion":`Onze suggestie`,"wizard.basis_official_hint":`Een openbare bron noemt deze hoeveelheid.`,"wizard.basis_suggestion_hint":`De hoeveelheid is onze suggestie. Pas hem gerust aan.`,"wizard.sources_link":`Waar komen deze suggesties vandaan?`,"wizard.review_title":`Controleren`,"wizard.review_household":`{people} personen, {days} dagen.`,"wizard.review_pets":`{n} huisdier(en).`,"wizard.review_items":`{n} items worden toegevoegd met voorraad 0.`,"wizard.review_ignored":`{n} worden genegeerd en niet meer voorgesteld.`,"wizard.review_footer":`Hoeveelheden met 'Onze suggestie' zijn van ons; pas ze gerust aan. Algemeen advies, geen medisch advies.`,"wizard.review_reminder":`Controleer je pakket elke 6 maanden.`,"wizard.first_saves":`Bij afronden worden deze antwoorden de instellingen van dit huishouden.`,"wizard.error_count":`Vul hele getallen van 0 tot 50 in.`,"wizard.error_people":`Vul minstens één persoon in.`,"wizard.error_duration":`Kies een aantal dagen tussen 1 en 365.`,"wizard.error_pet_name":`Vul een naam in.`,"wizard.error_amount":`Vul een getal in, 0 of meer.`,"wizard.error_unauthorized":`Alleen een Home Assistant-beheerder kan dit doen.`,"wizard.error_invalid":`Een aantal antwoorden is niet geaccepteerd. Ga terug en controleer ze.`,"wizard.error_full":`De inventaris zou meer dan 2000 items bevatten. Er is niets gewijzigd. Negeer suggesties of verwijder items en probeer het opnieuw.`,"wizard.error_apply":`De items konden niet worden toegevoegd. Er is niets gewijzigd; probeer het opnieuw.`,"wizard.error_generic":`Er ging iets mis: {message}`,"wizard.pending_title":`Instellen is nog niet afgerond`,"wizard.pending_notice":`Vraag een beheerder om dit huishouden verder in te stellen.`,"confirm.remove_title":`Item verwijderen`,"confirm.remove_message":`“{name}” verwijderen?`,"action.remove":`Verwijderen`,"toast.saved":`“{name}” opgeslagen`,"toast.removed":`“{name}” verwijderd`,"toast.restock_pushed":`Bijbestellijst verstuurd`,"switcher.label":`Huishouden`,"switcher.option_unavailable":`{name} (niet beschikbaar)`,"error.generic":`Er ging iets mis`};function Xr(e){return Pt({en:Jr,nl:Yr},{language:()=>{let t=e();return t?.locale?.language||t?.language||`en`}})}function Zr(e,t){let n=`status.${t}`,r=e(n);return r===n?t:r}var Qr={string:e=>typeof e==`string`?e:void 0,boolean:e=>typeof e==`boolean`?e:void 0,number:e=>typeof e==`number`&&Number.isFinite(e)?e:void 0,oneOf:e=>t=>typeof t==`string`&&e.includes(t)?t:void 0,stringArray:e=>Array.isArray(e)&&e.every(e=>typeof e==`string`)?e:void 0};function $r(e,t){try{let n=JSON.parse(e.getItem(t)??`{}`);return n&&typeof n==`object`&&!Array.isArray(n)?n:{}}catch{return{}}}function ei(e){let t=e.storage??globalThis.localStorage,{storageKey:n,defaults:r,schema:i}=e,a=e=>{try{Object.keys(e).length?t.setItem(n,JSON.stringify(e)):t.removeItem(n)}catch{}};return{load(e){let a=$r(t,n)[e],o=a&&typeof a==`object`?a:{},s={...r};for(let e of Object.keys(i)){let t=i[e](o[e]);t!==void 0&&(s[e]=t)}return s},save(e,r){let o=$r(t,n),s={};for(let e of Object.keys(i))s[e]=r[e];o[e]=s,a(o)},clear(e){let r=$r(t,n);delete r[e],a(r)}}}var ti=[`name`,`expiry`,`quantity`],ni={search:``,filterStatus:[],filterLocation:``,filterCategory:``,filterReadiness:``,sort:`name`};function ri(e){return typeof e==`string`?e&&e!==`all`?[e]:[]:Qr.stringArray(e)}var ii=`ready_home.panel.view`,ai=ei({storageKey:ii,defaults:ni,schema:{search:Qr.string,filterStatus:ri,filterLocation:Qr.string,filterCategory:Qr.string,filterReadiness:Qr.string,sort:Qr.oneOf(ti)}}),oi=`default`;function si(e){try{let t=localStorage.getItem(ii);if(!t)return;let n=JSON.parse(t);if(!n||typeof n!=`object`||Array.isArray(n)||!(`default`in n)||e==="default")return;e in n||(n[e]=n[oi]),delete n[oi],localStorage.setItem(ii,JSON.stringify(n))}catch{}}function ci(e,t){return e==null||Number.isNaN(Number(e))?``:Number(e)<=0?`bad`:Number(e)<Number(t)?`warn`:`ok`}function li(e){return y`
    <hpu-modal
      class="explain-dialog"
      open
      heading=${e._t(`readiness.title`)}
      @hpu-close=${e._closeReadiness}
    >
      <p>${e._t(`readiness.explain`)}</p>
      <p class="field-hint">${e._t(`readiness.example`)}</p>
      ${vr(e,`readiness`)}
    </hpu-modal>
  `}function ui(e){let t=e._snapshot?.completeness,n=Object.entries(t?.categories??{}),r=e._completenessPercent(),i=e._t(`completeness.title`),a=n.every(([,e])=>e.missing.length===0);return y`
    <hpu-modal
      class="completeness-dialog"
      open
      heading=${i}
      @hpu-close=${e._closeCompleteness}
    >
        <p>${e._t(`completeness.explain`)}</p>
        <p class="field-hint">${e._t(`completeness.example`)}</p>
        ${vr(e,`completeness`)}
        <div class="completeness-overall">
          ${e._t(`completeness.overall`)}:
          <strong>${e._pct(r)}</strong>
        </div>
        ${a?y`<p class="completeness-all">
              ${e._t(`completeness.all_complete`)}
            </p>`:x}
        ${n.map(([t,n])=>y`
            <hpu-section class="completeness-category" heading=${t} compact>
              <hpu-badge
                slot="actions"
                tone=${n.missing.length===0?`success`:`gray`}
              >
                ${n.complete}/${n.total} · ${e._pct(n.percent)}
                ${n.missing.length===0?y`<span
                      class="completeness-check"
                      title=${e._t(`completeness.category_complete`)}
                      aria-label=${e._t(`completeness.category_complete`)}
                      >✓</span
                    >`:x}
              </hpu-badge>
              ${n.missing.length>0?y`<hpu-list class="completeness-missing">
                    ${n.missing.map(t=>y`
                        <hpu-list-item
                          primary=${t.name}
                          secondary=${t.expired?e._t(`completeness.expired`):e._t(`completeness.stock`,{quantity:t.quantity,desired:t.desired_quantity})}
                          secondary-tone=${t.expired?`danger`:x}
                        ></hpu-list-item>
                      `)}
                  </hpu-list>`:x}
            </hpu-section>
          `)}
    </hpu-modal>
  `}function di(e){return{id:e.id,name:e.name,type:e.type??``,foodPerDay:e.food_grams_per_day,waterPerDay:e.water_liters_per_day}}function fi(e){return{key:e.key,count:e.count,caloriesPerPerson:e.calories_per_day,waterPerPerson:e.water_liters_per_day,caloriesSubtotal:e.count*e.calories_per_day,waterSubtotal:e.count*e.water_liters_per_day}}function pi(e){if(!e)return null;let t=(e.age_categories&&e.age_categories.length>0?e.age_categories:e.number_of_people==null?[]:[{key:`adults`,count:e.number_of_people,calories_per_day:e.calories_per_person_per_day,water_liters_per_day:e.water_liters_per_person_per_day}]).map(fi);if(t.reduce((e,t)=>e+t.count,0)<=0)return null;let n=(e.pets??[]).map(di),r=n.reduce((e,t)=>e+t.waterPerDay,0);return{rows:t,pets:n,dailyCalories:t.reduce((e,t)=>e+t.caloriesSubtotal,0),dailyWater:t.reduce((e,t)=>e+t.waterSubtotal,0)+r,dailyPetWater:r,dailyPetFood:n.reduce((e,t)=>e+t.foodPerDay,0),days:e.duration_hours/24}}function mi(e){return{rows:e.rows.map(e=>({key:e.key,count:e.count,caloriesPerPerson:e.caloriesPerPerson,caloriesSubtotal:e.caloriesSubtotal})),dailyTotal:e.dailyCalories,periodTotal:e.dailyCalories*e.days,days:e.days}}function hi(e){return{rows:e.pets.map(e=>({id:e.id,name:e.name,type:e.type,foodPerDay:e.foodPerDay})),dailyTotal:e.dailyPetFood,periodTotal:e.dailyPetFood*e.days,days:e.days}}function gi(e){return{rows:e.rows.map(e=>({key:e.key,count:e.count,waterPerPerson:e.waterPerPerson,waterSubtotal:e.waterSubtotal})),pets:e.pets.map(e=>({id:e.id,name:e.name,type:e.type,waterPerDay:e.waterPerDay})),dailyPets:e.dailyPetWater,dailyTotal:e.dailyWater,periodTotal:e.dailyWater*e.days,days:e.days}}function _i(e,t){let n=pi(e._settings);return y`
    <hpu-modal
      class="household-dialog"
      open
      heading=${e._t(t===`water`?`household.water_title`:t===`food`?`household.food_title`:`household.pet_food_title`)}
      @hpu-close=${e._closeHousehold}
    >
      ${n?t===`water`?Si(e,n):t===`food`?bi(e,n):xi(e,n):y`<p class="field-hint">${e._t(`household.not_configured`)}</p>`}
      ${vr(e,t)}
    </hpu-modal>
  `}function vi(e,t,n,r=[]){return y`<hpu-data-table
    class="summary-table"
    label=${e}
    .columns=${t}
    .rows=${n}
    .footer=${r}
  ></hpu-data-table>`}function yi(e){return e.type?`${e.name} (${e.type})`:e.name}function bi(e,t){let n=mi(t),r=Math.round(n.days*10)/10;return vi(e._t(`household.food_title`),[{key:`category`,label:e._t(`household.category`)},{key:`count`,label:e._t(`household.count`),align:`end`},{key:`perPerson`,label:e._t(`household.per_person`),align:`end`},{key:`subtotal`,label:e._t(`household.subtotal`),align:`end`}],n.rows.map(t=>({category:e._t(`household.${t.key}`),count:t.count,perPerson:e._formatAmount(t.caloriesPerPerson,`kcal`),subtotal:e._formatAmount(t.caloriesSubtotal,`kcal`)})),[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`kcal`)},{label:e._t(`household.total_period`,{days:r}),value:e._formatAmount(n.periodTotal,`kcal`)}])}function xi(e,t){let n=hi(t),r=Math.round(n.days*10)/10;return vi(e._t(`household.pet_food_title`),[{key:`pet`,label:e._t(`household.pet`)},{key:`perDay`,label:e._t(`household.food_per_day`),align:`end`}],n.rows.map(t=>({pet:yi(t),perDay:e._formatAmount(t.foodPerDay,`g`)})),[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`g`)},{label:e._t(`household.pet_food_period`,{days:r}),value:e._formatAmount(n.periodTotal,`g`)}])}function Si(e,t){let n=gi(t),r=Math.round(n.days*10)/10,i=[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`L`)},{label:e._t(`household.total_period`,{days:r}),value:e._formatAmount(n.periodTotal,`L`)}],a=vi(e._t(`household.water_title`),[{key:`category`,label:e._t(`household.category`)},{key:`count`,label:e._t(`household.count`),align:`end`},{key:`perPerson`,label:e._t(`household.per_person`),align:`end`},{key:`subtotal`,label:e._t(`household.subtotal`),align:`end`}],n.rows.map(t=>({category:e._t(`household.${t.key}`),count:t.count,perPerson:e._formatAmount(t.waterPerPerson,`L`),subtotal:e._formatAmount(t.waterSubtotal,`L`)})),n.pets.length>0?[]:i);return n.pets.length===0?a:y`${a}${vi(e._t(`household.pet`),[{key:`pet`,label:e._t(`household.pet`)},{key:`perDay`,label:e._t(`household.water_per_day`),align:`end`}],n.pets.map(t=>({pet:yi(t),perDay:e._formatAmount(t.waterPerDay,`L`)})),i)}`}function Ci(e){let t=e._form,n=e._optionList(e._settings?.locations??[],t.location||``),r=e._optionList(e._settings?.categories??[],t.category||``),i=e._formReadiness(),a=e._formTotalContents(),o=e._formTotalLiters(),s=e._formTotalCalories(),c=e._contentsUnitLabel(t.contents_unit||`unit`),l=``;a!=null&&t.contents_unit&&(l=`Total on hand: ${e._formatMeasureNumber(a)} ${c}`,o!=null&&(l+=` · ${e._formatMeasureNumber(o)} L`),s!=null&&(l+=` · ${e._formatMeasureNumber(s)} kcal`));let u=e._canWrite();return y`
    <hpu-modal
      open
      fullscreen-mobile
      heading=${e._editing?e._t(`dialog.edit_title`):e._t(`dialog.add_title`)}
      @hpu-close=${t=>{t.detail.reason===`backdrop`?t.preventDefault():e._closeDialog()}}
    >
      <hpu-form
        @hpu-submit=${()=>void e._save()}
        @hpu-invalid=${()=>void e._save()}
      >
        <hpu-form-section heading="Details" plain>
          ${Y(e,`barcode`,e._t(`field.barcode`),{write:u,error:e._barcodeError,end:u?y`
                  ${e._mdButton(e._t(`action.scan`),{variant:`outlined`,disabled:e._scanning,onClick:()=>void e._scanBarcode()})}
                  ${e._mdButton(e._t(`action.lookup`),{variant:`outlined`,disabled:e._scanning||!(t.barcode||``).trim(),onClick:()=>void e._lookupBarcode()})}
                `:void 0})}
          ${Y(e,`name`,`Name`,{write:u,required:u})}
          <div class="row2">
            ${Ti(e,`location`,`Location`,n.map(e=>({value:e,label:e})),{write:u,required:u,placeholder:`Select location`,searchable:!0})}
            ${Ti(e,`category`,`Category`,r.map(e=>({value:e,label:e})),{write:u,required:u,placeholder:`Select category`,searchable:!0})}
          </div>
          ${Ti(e,`priority`,e._t(`field.priority`),Xe.map(t=>({value:t,label:e._t(`priority.${t}`)})),{write:u,fallback:`important`})}
          ${Y(e,`notes`,e._t(`field.notes`),{write:u})}
        </hpu-form-section>

        <hpu-form-section heading="Stock" plain>
          <div class="row3">
            ${Y(e,`quantity`,`Quantity`,{write:u,required:u,numeric:!0,fallback:`1`,hint:l})}
            ${Y(e,`desired_quantity`,`Desired quantity`,{write:u,numeric:!0,fallback:`0`})}
            ${Ti(e,`unit`,`Unit`,Je.map(e=>({value:e,label:Ze(e)})),{write:u,required:u,fallback:`piece`})}
          </div>
          <div class="row2">
            ${Y(e,`contents_per_unit`,`Contents per unit`,{write:u,required:u&&(i===`food`||i===`water`||i===`pet_food`),numeric:!0,hint:`How much is in one bottle, can, or pack?`})}
            ${Ti(e,`contents_unit`,`Contents unit`,Ye.map(e=>({value:e,label:Ze(e)})),{write:u,required:u&&(i===`food`||i===`water`||i===`pet_food`),placeholder:`Select unit`,hint:`Liter, milliliter, gram, or kilogram for one stock unit.`})}
          </div>
          ${e._showCaloriesField()?Y(e,`calories_per_content`,`Calories (kcal) per ${c}`,{write:u,required:u&&i===`food`,numeric:!0,hint:`Calories per contents unit${s==null?``:` · Total calories on hand: ${e._formatMeasureNumber(s)} kcal`}`}):x}
          ${i===`none`?y`<div class="field-hint">
                Category is not mapped to food, water or pet food — this item will not
                count toward readiness.
              </div>`:x}
        </hpu-form-section>

        <hpu-form-section heading="Dates" plain>
          ${Y(e,`expiry_date`,`Expiry`,{write:u,type:`date`})}
        </hpu-form-section>

        ${e._error?y`<div class="error" role="alert">${e._error}</div>`:x}
      </hpu-form>
      <div slot="actions">
        ${e._mdButton(u?e._t(`action.cancel`):e._t(`action.close`),{variant:`text`,onClick:e._closeDialog})}
        ${u?e._mdButton(e._t(`action.save`),{variant:`filled`,disabled:e._saving,onClick:()=>void e._save()}):x}
      </div>
    </hpu-modal>
  `}function Y(e,t,n,r){return y`<hpu-input
    name=${t}
    label=${n}
    type=${r.type??`text`}
    inputmode=${r.numeric?`decimal`:``}
    hint=${r.hint??``}
    error=${r.error??e._fieldErrors[t]??``}
    ?required=${r.required??!1}
    ?disabled=${!r.write}
    .value=${e._form[t]||r.fallback||``}
    @hpu-input=${r.numeric?wi(e,t):e._onField(t)}
    >${r.end?y`<span slot="end" class="field-end">${r.end}</span>`:x}</hpu-input
  >`}function wi(e,t){let n=e._onField(t);return e=>{let t=Pr(e.detail.value);t!==e.detail.value&&(e.currentTarget.value=t),n(new CustomEvent(`hpu-input`,{detail:{value:t}}))}}function Ti(e,t,n,r,i){return y`<hpu-select
    name=${t}
    label=${n}
    placeholder=${i.placeholder??``}
    hint=${i.hint??``}
    error=${e._fieldErrors[t]??``}
    ?required=${i.required??!1}
    ?disabled=${!i.write}
    ?searchable=${i.searchable??!1}
    search-mode=${i.searchable?`list`:x}
    .options=${r}
    .value=${e._form[t]||i.fallback||``}
    @hpu-change=${e._onField(t)}
  ></hpu-select>`}function Ei(e){return y`
    <hpu-section class="pending-notice" heading=${e._t(`wizard.pending_title`)}>
      <p role="status">${e._t(`wizard.pending_notice`)}</p>
    </hpu-section>
  `}var Di=0,X=class extends S{constructor(...e){super(...e),this.#e=this.attachInternals(),this.#t=`hpu-radio-${Di++}`,this.label=``,this.name=``,this.value=``,this.options=[],this.disabled=!1,this.hint=``,this.error=``,this.orientation=`vertical`}static{this.formAssociated=!0}#e;#t;static{this.styles=[ln,o`
      :host {
        /* Long unbroken text wraps instead of overflowing the component. */
        overflow-wrap: anywhere;
        --_visual-w: 20px;
        --_visual-h: 20px;
        display: block;
      }
      fieldset {
        margin: 0;
        padding: 0;
        border: 0;
        min-inline-size: 0;
      }
      legend {
        padding: 0;
        margin-block-end: var(--hpu-space-1);
        font-size: var(--hpu-text-sm);
        font-weight: var(--hpu-weight-medium);
      }
      .options {
        display: flex;
        flex-direction: column;
      }
      :host([orientation='horizontal']) .options {
        flex-direction: row;
        flex-wrap: wrap;
        column-gap: var(--hpu-space-5);
      }
      .visual {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: 20px;
        block-size: 20px;
        border: 2px solid var(--hpu-border-strong);
        border-radius: 50%;
        background: var(--hpu-surface-raised);
      }
      input:checked + .visual {
        border-color: var(--hpu-accent);
      }
      input:checked + .visual::after {
        content: '';
        inline-size: 10px;
        block-size: 10px;
        border-radius: 50%;
        background: var(--hpu-accent);
      }
      .hint,
      .error {
        margin-inline-start: 0;
        margin-block-start: var(--hpu-space-1);
      }
      .row.is-disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `]}render(){return y`<fieldset
      ?disabled=${this.disabled}
      aria-invalid=${this.error?`true`:x}
      aria-describedby=${j([this.hint?`${this.#t}-hint`:``,this.error?`${this.#t}-error`:``].filter(Boolean).join(` `)||void 0)}
    >
      ${this.label?y`<legend>${this.label}</legend>`:x}
      <div class="options">
        ${this.options.map(e=>y`<label class="row ${e.disabled?`is-disabled`:``}">
              <input
                type="radio"
                name=${this.#t}
                .value=${e.value}
                .checked=${e.value===this.value}
                ?disabled=${e.disabled}
                @change=${this.#n}
              />
              <span class="visual"></span>${e.label}
            </label>`)}
      </div>
      ${this.hint?y`<p class="hint" id="${this.#t}-hint">${this.hint}</p>`:x}
      ${this.error?y`<p class="error" id="${this.#t}-error" role="alert">
              <hpu-icon .path=${Wt} size="xs"></hpu-icon>${this.error}
            </p>`:x}
    </fieldset>`}updated(){this.#e.setFormValue(this.value||null)}#n(e){this.value=e.target.value,this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:{value:this.value},bubbles:!0,composed:!0}))}formDisabledCallback(e){this.disabled=e}formResetCallback(){this.value=this.getAttribute(`value`)??``}};k([C()],X.prototype,`label`,void 0),k([C()],X.prototype,`name`,void 0),k([C()],X.prototype,`value`,void 0),k([C({attribute:!1})],X.prototype,`options`,void 0),k([C({type:Boolean,reflect:!0})],X.prototype,`disabled`,void 0),k([C()],X.prototype,`hint`,void 0),k([C()],X.prototype,`error`,void 0),k([C({reflect:!0})],X.prototype,`orientation`,void 0),X=k([O(`hpu-radio-group`)],X);var Oi=[`adults`,`children`,`babies_toddlers`,`seniors`],ki=8760,Ai=24,ji=`custom`;function Mi(){return{counts:{adults:`2`,children:`0`,babies_toddlers:`0`,seniors:`0`},durationChoice:`72`,customDuration:``,pets:[]}}function Ni(e){let t={adults:0,children:0,babies_toddlers:0,seniors:0},n=new Map((e?.age_categories??[]).map(e=>[e.key,e.count])),r=0;for(let e of Oi){let i=Number(n.get(e)??0),a=Number.isFinite(i)?Math.min(50,Math.max(0,Math.floor(i))):0;t[e]=a,r+=a}let i=!1;if(r<1){let n=Math.floor(Number(e?.number_of_people??0));n>=1?t.adults=Math.min(50,n):(t.adults=2,i=!0)}let a=Number(e?.duration_hours),o=Number.isFinite(a)?Math.min(ki,Math.max(Ai,Math.round(a))):72,s=(e?.pets??[]).map(e=>({name:(e.name||`Pet`).slice(0,100),type:(e.type??``).slice(0,100),food_grams_per_day:Pi(e.food_grams_per_day),water_liters_per_day:Pi(e.water_liters_per_day)}));return{answers:{counts:{...t},duration_hours:o,pets:s},context:{counts:t,assumed:i,days:Math.round(o/24*10)/10,pets:s.length}}}function Pi(e){let t=Number(e);return Number.isFinite(t)&&t>=0&&t<=1e6?t:0}var Fi=/^\d+$/;function Ii(e){let t=e.trim();return Fi.test(t)?Number(t):null}function Li(e){let t=e.trim().replace(`,`,`.`);if(!/^\d+(\.\d+)?$/.test(t)&&!/^\.\d+$/.test(t))return null;let n=Number(t);return Number.isFinite(n)?n:null}function Ri(e){let t=0;for(let n of Oi){let r=Ii(e.counts[n]);if(r===null||r>50)return`wizard.error_count`;t+=r}return t<1?`wizard.error_people`:null}function zi(e){if(e.durationChoice!==`custom`)return Ii(e.durationChoice);let t=Ii(e.customDuration);return t!==null&&t>=1&&t<=365?t*24:null}function Bi(e){return zi(e)===null?`wizard.error_duration`:null}function Vi(e){return e.pets.map(e=>({...e.name.trim()?{}:{name:`wizard.error_pet_name`},...Li(e.food)===null?{food:`wizard.error_amount`}:{},...Li(e.water)===null?{water:`wizard.error_amount`}:{}}))}function Hi(e){let t={};for(let n of Oi)t[n]=Ii(e.counts[n])??0;return{counts:t,duration_hours:zi(e)??72,pets:e.pets.map(e=>({name:e.name.trim(),type:e.type.trim(),food_grams_per_day:Li(e.food)??0,water_liters_per_day:Li(e.water)??0}))}}var Ui=(e,t)=>`${e}/${t}`,Wi=()=>({unchecked:new Set,ignoredNow:new Set,restored:new Set});function Gi(e,t,n){let r=Ui(e,t.key);return t.exists?`exists`:t.ignored&&!n.restored.has(r)?`ignored`:n.ignoredNow.has(r)?`ignored_now`:n.unchecked.has(r)?`unchecked`:`selected`}function Ki(e,t){let n={},r={},i=0,a=0,o=0;for(let s of e.templates)for(let e of s.items){let c=Gi(s.id,e,t);c===`selected`?((n[s.id]??=[]).push(e.key),i++):c===`ignored_now`?((r[s.id]??=[]).push(e.key),a++):c===`exists`&&o++}return{selected:n,ignored:r,selectedCount:i,ignoredCount:a,existingCount:o}}function qi(e,t,n){return t.filter(t=>{let r=Gi(e,t,n);return r===`selected`||r===`unchecked`}).map(t=>Ui(e,t.key))}function Ji(e,t,n){if(!e||!t)return``;let r=e.texts?.[t];return r?(n.toLowerCase().startsWith(`nl`)?r.nl:void 0)??r.en??``:``}var Yi={S1:`Rijksoverheid / Denk Vooruit: emergency kit`,S2:`Rijksoverheid / Denk Vooruit: emergency kit FAQ`,S3:`Rijksoverheid: what is in an emergency kit`,S4:`Red Cross (NL)`,S8:`IFAW: emergency plan for your pet`,S9:`ready.gov`,S11:`European Commission: preparedness`,S12:`Swedish Civil Contingencies Agency (MCF)`,S13:`Norwegian Directorate for Civil Protection (DSB)`},Xi=`https://github.com/tempi-marathon/ha-ready-home/blob/main/docs/09-preparedness-sources.md`;function Zi(e){return e.map(e=>Yi[e]).filter(e=>!!e)}function Qi(e){if(typeof e==`object`&&e){let t=e.code;if(typeof t==`string`)return t}}function $i(e){switch(e){case`unauthorized`:return`wizard.error_unauthorized`;case`invalid_format`:return`wizard.error_invalid`;case`inventory_full`:return`wizard.error_full`;case`apply_failed`:return`wizard.error_apply`;default:return`wizard.error_generic`}}function ea(e,t,n){let r=e.length?Math.round((t+1)/e.length*100):0;return y`
    <nav class="stepper" aria-label=${n.label}>
      <ol class="stepper-full">
        ${e.map((e,r)=>{let i=r<t?`done`:r===t?`active`:`todo`;return y`<li
            class="step ${i}"
            data-step=${e.id}
            aria-current=${i===`active`?`step`:`false`}
          >
            <span class="step-dot" aria-hidden="true">${i===`done`?`✓`:r+1}</span>
            <span class="step-label">${e.label}</span>
            ${i===`done`?y`<span class="sr-only">(${n.done})</span>`:``}
          </li>`})}
      </ol>
      <div class="stepper-compact">
        <p class="stepper-compact-text">${n.compact}</p>
        <div
          class="stepper-bar"
          role="progressbar"
          aria-valuemin="1"
          aria-valuemax=${e.length}
          aria-valuenow=${t+1}
          aria-label=${n.compact}
        >
          <span style="width: ${r}%"></span>
        </div>
      </div>
    </nav>
  `}var ta=o`
  .stepper {
    margin: 0 0 16px;
  }
  .stepper-full {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .step {
    flex: 1 1 0;
    min-width: 0;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
  }
  /* The thin connector runs from this circle to the next one. */
  .step:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 14px;
    left: calc(50% + 20px);
    right: calc(-50% + 20px);
    height: 2px;
    background: var(--hpu-border);
  }
  .step.done:not(:last-child)::after {
    background: var(--hpu-primary-solid, var(--hpu-accent));
  }
  .step-dot {
    box-sizing: border-box;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 600;
    border: 2px solid var(--hpu-border);
    color: var(--hpu-text-muted);
    background: var(--hpu-surface);
  }
  .step.active .step-dot {
    background: var(--hpu-primary-solid, var(--hpu-accent));
    border-color: var(--hpu-primary-solid, var(--hpu-accent));
    color: var(--hpu-primary-on, #fff);
  }
  .step.done .step-dot {
    border-color: var(--hpu-primary-solid, var(--hpu-accent));
    color: var(--hpu-primary-solid, var(--hpu-accent));
  }
  .step-label {
    font-size: 0.75rem;
    color: var(--hpu-text-muted);
    overflow-wrap: anywhere;
  }
  .step.active .step-label {
    color: var(--hpu-text);
    font-weight: 600;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .stepper-compact {
    display: none;
  }
  .stepper-compact-text {
    margin: 0 0 6px;
    font-size: 0.85rem;
    font-weight: 600;
  }
  .stepper-bar {
    height: 4px;
    border-radius: 2px;
    background: var(--hpu-border);
    overflow: hidden;
  }
  .stepper-bar > span {
    display: block;
    height: 100%;
    background: var(--hpu-primary-solid, var(--hpu-accent));
  }
  @media (max-width: 720px) {
    .stepper-full {
      display: none;
    }
    .stepper-compact {
      display: block;
    }
  }
`;function Z(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var na=[`people`,`duration`,`pets`,`items`,`review`],ra=[`items`,`review`],Q=class extends S{constructor(...e){super(...e),this.configEntryId=null,this.mode=`first`,this.prefill=null,this.modal=!1,this._step=`intro`,this._form=Mi(),this._saved=null,this._showErrors=!1,this._preview=null,this._texts=null,this._previewBusy=!1,this._previewError=``,this._choice=Wi(),this._ignoredOpen={},this._busy=!1,this._error=``,this._alive=!1,this._previewToken=0,this._t=Xr(()=>this.hass),this._next=()=>{if(this._busy)return;if(this._stepError(this._step)){this._showErrors=!0;return}this._showErrors=!1,this._error=``;let e=this._flow[this._flow.indexOf(this._step)+1];e&&(this._step=e,e===`items`&&this._loadPreview())},this._back=()=>{if(this._busy)return;this._showErrors=!1,this._error=``;let e=this._flow,t=e.indexOf(this._step);t<=0?this.mode===`first`&&(this._step=`intro`):this._step=e[t-1]},this._continue=()=>{this._step=`people`},this._close=()=>{this.dispatchEvent(new CustomEvent(`wizard-close`,{bubbles:!0,composed:!0}))},this._skip=async()=>{if(!this._busy){this._busy=!0,this._error=``;try{await lr(this.hass,this.configEntryId),this._done(null)}catch(e){this._alive&&(this._error=this._errorText(e))}finally{this._alive&&(this._busy=!1)}}},this._apply=async()=>{if(this._busy||!this._preview)return;let e=Ki(this._preview,this._choice);this._busy=!0,this._error=``;try{let t=await cr(this.hass,this._answers(),e.selected,e.ignored,this.configEntryId);this._done(t)}catch(e){this._alive&&(this._error=this._errorText(e))}finally{this._alive&&(this._busy=!1)}},this._addPet=()=>{this._form={...this._form,pets:[...this._form.pets,{name:``,type:``,food:``,water:``}]}}}connectedCallback(){super.connectedCallback(),this._alive=!0,this.mode===`add`?(this._step=`items`,this._startAdd()):(this._step=`intro`,this._form=Mi(),this._loadTexts())}willUpdate(e){this.mode===`add`&&e.has(`prefill`)&&this._alive&&this.prefill&&!this._saved&&this._startAdd()}_startAdd(){this.prefill&&(this._saved=Ni(this.prefill),this._preview=null,this._choice=Wi(),this._loadPreview())}_answers(){return this.mode===`add`&&this._saved?this._saved.answers:Hi(this._form)}disconnectedCallback(){super.disconnectedCallback(),this._alive=!1,this._previewToken++}get _language(){return this.hass?.locale?.language||this.hass?.language||`en`}_serverText(e){return Ji({texts:{...this._texts,...this._preview?.texts}},e,this._language)}_text(e,t){return this._serverText(e)||this._t(t)}async _loadTexts(){if(!(Ri(this._form)||Bi(this._form)))try{let e=await sr(this.hass,Hi({...this._form,pets:[]}),this.configEntryId);this._alive&&e?.texts&&(this._texts=e.texts)}catch{}}async _loadPreview(){let e=++this._previewToken;this._previewBusy=!0,this._previewError=``;try{let t=await sr(this.hass,this._answers(),this.configEntryId);if(!this._alive||e!==this._previewToken)return;this._preview=t,t.texts&&(this._texts=t.texts)}catch(t){if(!this._alive||e!==this._previewToken)return;this._preview=null,this._previewError=this._errorText(t)}finally{this._alive&&e===this._previewToken&&(this._previewBusy=!1)}}_errorText(e){let t=$i(Qi(e));return t===`wizard.error_generic`?this._t(t,{message:P(e)}):this._t(t)}get _flow(){return this.mode===`add`?ra:na}_stepError(e){return e===`people`?Ri(this._form)!==null:e===`duration`?Bi(this._form)!==null:e===`pets`&&Vi(this._form).some(e=>Object.keys(e).length>0)}_done(e){this.dispatchEvent(new CustomEvent(`wizard-done`,{detail:{mode:this.mode,result:e},bubbles:!0,composed:!0}))}_setCount(e,t){this._form={...this._form,counts:{...this._form.counts,[e]:t}}}_setPet(e,t){this._form={...this._form,pets:this._form.pets.map((n,r)=>r===e?{...n,...t}:n)}}_removePet(e){this._form={...this._form,pets:this._form.pets.filter((t,n)=>n!==e)}}_updateChoice(e){this._choice={unchecked:e.unchecked??this._choice.unchecked,ignoredNow:e.ignoredNow??this._choice.ignoredNow,restored:e.restored??this._choice.restored}}_toggleRow(e,t){let n=new Set(this._choice.unchecked);t?n.delete(e):n.add(e),this._updateChoice({unchecked:n})}_toggleAll(e,t){let n=new Set(this._choice.unchecked);for(let r of e)t?n.delete(r):n.add(r);this._updateChoice({unchecked:n})}_ignoreRow(e){let t=new Set(this._choice.ignoredNow);t.add(e),this._updateChoice({ignoredNow:t})}_restoreRow(e){let t=new Set(this._choice.ignoredNow),n=new Set(this._choice.restored),r=new Set(this._choice.unchecked);t.delete(e)||n.add(e),r.delete(e),this._updateChoice({ignoredNow:t,restored:n,unchecked:r})}render(){let e=this.mode===`add`?this._t(`dialog.template_title`):this._t(`wizard.title`),t=y`${this._renderBody()}`,n=this._renderActions();return this.modal?y`<hpu-modal
        open
        fullscreen-mobile
        class="wizard-modal"
        heading=${e}
        @hpu-close=${e=>{e.detail?.reason===`backdrop`?e.preventDefault():this._close()}}
      >
        ${t}
        <div slot="actions" class="actions">${n}</div>
      </hpu-modal>`:y`<hpu-section class="wizard-inline" heading=${e}>
      ${t}
      <div class="actions inline-actions">${n}</div>
    </hpu-section>`}_btn(e,t,n,r=!1,i=``){return y`<hpu-button
      class=${i}
      variant=${t}
      tone="primary"
      ?disabled=${r}
      @hpu-click=${n}
      >${e}</hpu-button
    >`}_renderActions(){let e=this._step;if(e===`intro`)return y`${this._btn(this._t(`wizard.skip`),`outlined`,this._skip,this._busy,`wizard-skip`)}
      ${this._btn(this._t(`wizard.continue`),`filled`,this._continue,this._busy,`wizard-continue`)}`;let t=this.mode===`add`?this._btn(this._t(`action.cancel`),`text`,this._close,this._busy,`wizard-cancel`):x,n=e===`people`||e===`items`&&this.mode===`add`?x:this._btn(this._t(`wizard.back`),`text`,this._back,this._busy,`wizard-back`);if(e===`review`){let e=this._preview?Ki(this._preview,this._choice):null,r=this.mode===`add`&&(!e||e.selectedCount+e.ignoredCount===0),i=this.mode===`first`?this._t(`wizard.finish`,{n:e?.selectedCount??0}):this._t(`template.add_selected`,{n:e?.selectedCount??0});return y`${t}${n}${this._btn(i,`filled`,this._apply,this._busy||!this._preview||r,`wizard-apply`)}`}let r=this._busy||e===`items`&&(this._previewBusy||!this._preview);return y`${t}${n}${this._btn(this._t(`wizard.next`),`filled`,this._next,r,`wizard-next`)}`}_renderBody(){let e=this._step;return y`
      ${this.mode===`first`?this._renderStepper():x}
      ${this.mode===`add`&&e===`items`?this._renderContext():x}
      ${e===`intro`?this._renderIntro():x}
      ${e===`people`?this._renderPeople():x}
      ${e===`duration`?this._renderDuration():x}
      ${e===`pets`?this._renderPets():x}
      ${e===`items`?this._renderItems():x}
      ${e===`review`?this._renderReview():x}
      ${this._error?y`<div class="error" role="alert">${this._error}</div>`:x}
    `}_renderStepper(){let e=na.indexOf(this._step);if(e<0)return x;let t=na.map(e=>({id:e,label:this._t(`wizard.step_${e}`)}));return ea(t,e,{label:this._t(`wizard.stepper_label`),done:this._t(`wizard.step_done`),compact:this._t(`wizard.step_compact`,{n:e+1,total:na.length,label:t[e].label})})}_count(e,t){let n=new Intl.PluralRules(this._language).select(t)===`one`;return this._t(`wizard.ctx_${e}_${n?`one`:`other`}`,{n:this._formatNumber(t)})}_renderContext(){let e=this._saved?.context;if(!e)return x;if(e.assumed)return y`<p class="field-hint add-context" role="note">${this._t(`wizard.add_context_none`)}</p>`;let t=[...Oi.filter(t=>e.counts[t]>0).map(t=>this._count(t,e.counts[t])),this._count(`days`,e.days),...e.pets>0?[this._count(`pets`,e.pets)]:[]];return y`<p class="field-hint add-context" role="note">
      ${this._t(`wizard.add_context`,{summary:t.join(`, `)})}
    </p>`}_renderIntro(){return y`
      <h3 class="step-title">${this._t(`wizard.intro_title`)}</h3>
      <p>${this._t(`wizard.intro_text`)}</p>
      <p class="field-hint">${this._t(`wizard.intro_skip_hint`)}</p>
    `}_numberField(e,t,n,r={}){return y`<hpu-input
      name=${r.name??``}
      label=${e}
      inputmode="numeric"
      hint=${r.hint??``}
      error=${r.error?this._t(r.error):``}
      .value=${t}
      @hpu-input=${e=>n(e.detail.value)}
    ></hpu-input>`}_renderPeople(){let e=this._showErrors?Ri(this._form):null;return y`
      <h3 class="step-title">${this._t(`wizard.people_title`)}</h3>
      <p class="field-hint">${this._t(`wizard.people_hint`)}</p>
      <div class="grid2">
        ${Oi.map(e=>this._numberField(this._t(`household.${e}`),this._form.counts[e],t=>this._setCount(e,t),{name:`count_${e}`}))}
      </div>
      ${e?y`<div class="error" role="alert">${this._t(e)}</div>`:x}
    `}_renderDuration(){let e=[{value:`72`,label:this._t(`wizard.duration_72`)},{value:`168`,label:this._t(`wizard.duration_168`)},{value:`336`,label:this._t(`wizard.duration_336`)},{value:`720`,label:this._t(`wizard.duration_720`)},{value:ji,label:this._t(`wizard.duration_custom`)}],t=this._form.durationChoice===ji,n=this._showErrors?Bi(this._form):null;return y`
      <h3 class="step-title">${this._t(`wizard.duration_title`)}</h3>
      <hpu-radio-group
        class="duration-choice"
        label=${this._t(`wizard.duration_title`)}
        .options=${e}
        .value=${this._form.durationChoice}
        @hpu-change=${e=>{this._form={...this._form,durationChoice:e.detail.value}}}
      ></hpu-radio-group>
      ${t?this._numberField(this._t(`wizard.duration_custom_label`),this._form.customDuration,e=>{this._form={...this._form,customDuration:e}},{name:`custom_duration`,error:n??void 0}):x}
      <p class="field-hint duration-note">${this._text(`duration_note`,`wizard.duration_note`)}</p>
      ${n&&!t?y`<div class="error" role="alert">${this._t(n)}</div>`:x}
    `}_renderPets(){let e=Vi(this._form);return y`
      <h3 class="step-title">${this._t(`wizard.pets_title`)}</h3>
      <p class="field-hint">${this._t(`wizard.pets_hint`)}</p>
      ${this._form.pets.map((t,n)=>y`
          <div class="pet-card" data-pet=${n}>
            <div class="grid2">
              <hpu-input
                name="pet_name"
                label=${this._t(`wizard.pet_name`)}
                error=${this._showErrors&&e[n]?.name?this._t(e[n].name):``}
                .value=${t.name}
                @hpu-input=${e=>this._setPet(n,{name:e.detail.value})}
              ></hpu-input>
              <hpu-input
                name="pet_type"
                label=${this._t(`wizard.pet_type`)}
                .value=${t.type}
                @hpu-input=${e=>this._setPet(n,{type:e.detail.value})}
              ></hpu-input>
              <hpu-input
                name="pet_food"
                label=${this._t(`wizard.pet_food`)}
                inputmode="decimal"
                error=${this._showErrors&&e[n]?.food?this._t(e[n].food):``}
                .value=${t.food}
                @hpu-input=${e=>this._setPet(n,{food:e.detail.value})}
              ></hpu-input>
              <hpu-input
                name="pet_water"
                label=${this._t(`wizard.pet_water`)}
                inputmode="decimal"
                hint=${this._text(`hint_pet_water`,`wizard.pet_water_hint`)}
                error=${this._showErrors&&e[n]?.water?this._t(e[n].water):``}
                .value=${t.water}
                @hpu-input=${e=>this._setPet(n,{water:e.detail.value})}
              ></hpu-input>
            </div>
            ${this._btn(this._t(`wizard.pet_remove`),`text`,()=>this._removePet(n),!1,`pet-remove`)}
          </div>
        `)}
      ${this._btn(this._t(`wizard.pet_add`),`outlined`,this._addPet,!1,`pet-add`)}
      ${this._form.pets.length===0?y`<p class="field-hint">${this._t(`wizard.pets_none`)}</p>`:x}
    `}_quantity(e,t){return e.key===`emergency_cash`?`${t.cash.currency} ${e.desired_quantity}`:`${e.desired_quantity} ${e.unit}`}_renderRowInfo(e){let t=this._serverText(e.hint),n=Zi(e.sources);return y`
      ${t?y`<span class="row-hint">${t}</span>`:x}
      ${n.length?y`<span class="row-sources"
            >${this._t(`wizard.listed_by`)} ${n.join(`, `)}</span
          >`:y`<span class="row-sources">${this._t(`wizard.no_source`)}</span>`}
    `}_badge(e){let t=e.basis===`official`;return y`<hpu-badge
      class="basis-badge ${t?`official`:`suggestion`}"
      tone=${t?`success`:`gray`}
      size="sm"
      title=${this._t(t?`wizard.basis_official_hint`:`wizard.basis_suggestion_hint`)}
      >${this._t(t?`wizard.basis_official`:`wizard.basis_suggestion`)}</hpu-badge
    >`}_renderItems(){if(this._previewBusy)return y`<p class="field-hint">${this._t(`wizard.loading`)}</p>`;let e=this._preview;if(!e)return y`<div class="error" role="alert">${this._previewError}</div>
        ${this._btn(this._t(`wizard.retry`),`outlined`,()=>void this._loadPreview(),!1,`wizard-retry`)}`;let t=Ki(e,this._choice);return y`
      <h3 class="step-title">${this._t(`wizard.items_title`)}</h3>
      <p class="field-hint">${this._t(`template.skip_existing`)}</p>
      ${t.existingCount?y`<p class="field-hint existing-note">
            ${this._t(`wizard.existing_note`,{n:t.existingCount})}
          </p>`:x}
      ${e.templates.map(t=>{let n=qi(t.id,t.items,this._choice),r=n.every(e=>!this._choice.unchecked.has(e)),i=t.items.filter(e=>{let n=Gi(t.id,e,this._choice);return n===`selected`||n===`unchecked`}),a=t.items.filter(e=>{let n=Gi(t.id,e,this._choice);return n===`ignored`||n===`ignored_now`});if(!i.length&&!a.length)return x;let o=!!this._ignoredOpen[t.id];return y`
          <section class="tpl" data-template=${t.id}>
            <div class="tpl-head">
              <h4>${t.name}</h4>
              ${n.length?y`<hpu-checkbox
                    class="tpl-all"
                    .checked=${r}
                    @hpu-change=${()=>this._toggleAll(n,!r)}
                    >${this._t(`template.select_all`)}</hpu-checkbox
                  >`:x}
            </div>
            ${i.map(n=>{let r=Ui(t.id,n.key);return y`<div class="row" data-row=${r}>
                <hpu-checkbox
                  class="row-check"
                  .checked=${!this._choice.unchecked.has(r)}
                  @hpu-change=${e=>this._toggleRow(r,e.detail.checked)}
                  >${n.name}</hpu-checkbox
                >
                <span class="row-qty">${this._quantity(n,e)}</span>
                ${this._badge(n)}
                ${this._btn(this._t(`template.ignore`),`text`,()=>this._ignoreRow(r),this._busy,`row-ignore`)}
                <div class="row-info">${this._renderRowInfo(n)}</div>
              </div>`})}
            ${a.length?y`<div class="ignored-block">
                  ${this._btn(this._t(o?`template.hide_ignored`:`template.show_ignored`,{n:a.length}),`text`,()=>{this._ignoredOpen={...this._ignoredOpen,[t.id]:!o}},!1,`ignored-toggle`)}
                  ${o?a.map(e=>{let n=Ui(t.id,e.key);return y`<div class="row ignored-row" data-row=${n}>
                          <span class="row-name">${e.name}</span>
                          ${this._btn(this._t(`template.restore`),`text`,()=>this._restoreRow(n),this._busy,`row-restore`)}
                        </div>`}):x}
                </div>`:x}
          </section>
        `})}
      <p class="field-hint">
        <a href=${Xi} target="_blank" rel="noopener noreferrer"
          >${this._t(`wizard.sources_link`)}</a
        >
      </p>
    `}_formatNumber(e){return new Intl.NumberFormat(this._language,{maximumFractionDigits:1}).format(e)}_renderReview(){let e=this._preview;if(!e)return x;let t=Ki(e,this._choice),n=this._answers(),r=Object.values(n.counts).reduce((e,t)=>e+t,0),i=this.mode===`add`,a=Math.round(n.duration_hours/24*10)/10,o=e.targets,s=this._text(`review_footer`,`wizard.review_footer`),c=this._text(`review_reminder`,`wizard.review_reminder`);return y`
      <h3 class="step-title">${this._t(`wizard.review_title`)}</h3>
      ${i?x:y`<p class="review-summary">
              ${this._t(`wizard.review_household`,{people:r,days:this._formatNumber(a)})}
              ${n.pets.length?this._t(`wizard.review_pets`,{n:n.pets.length}):``}
            </p>
            <ul class="targets">
              <li>${this._t(`stat.water`)}: ${this._formatNumber(o.water_liters)} L</li>
              <li>${this._t(`stat.food`)}: ${this._formatNumber(o.food_kcal)} kcal</li>
              ${o.pet_food_g>0?y`<li>${this._t(`stat.pet_food`)}: ${this._formatNumber(o.pet_food_g)} g</li>`:x}
            </ul>`}
      <p class="review-counts">
        ${this._t(`wizard.review_items`,{n:t.selectedCount})}
        ${t.ignoredCount?this._t(`wizard.review_ignored`,{n:t.ignoredCount}):``}
      </p>
      ${e.templates.map(t=>{let n=t.items.filter(e=>Gi(t.id,e,this._choice)===`selected`);return n.length?y`<section class="tpl review-tpl" data-template=${t.id}>
              <h4>${t.name}</h4>
              <ul>
                ${n.map(n=>y`<li data-row=${Ui(t.id,n.key)}>
                    ${n.name} <span class="row-qty">${this._quantity(n,e)}</span>
                    ${this._badge(n)}
                  </li>`)}
              </ul>
            </section>`:x})}
      ${i?x:y`<p class="field-hint">${this._t(`wizard.first_saves`)}</p>`}
      <p class="field-hint review-footer">${s}</p>
      <p class="field-hint review-reminder">${c}</p>
    `}static{this.styles=o`
    :host {
      display: block;
      color: var(--hpu-text);
    }
    /* The first-setup wizard is a centred column, not the full width of a desktop. */
    .wizard-inline {
      display: block;
      box-sizing: border-box;
      width: 100%;
      max-width: 700px;
      margin-inline: auto;
    }
    ${ta}
    .step-title {
      margin: 0 0 8px;
      font-size: 1.05rem;
    }
    .field-hint {
      color: var(--hpu-text-muted);
      font-size: 0.8rem;
      line-height: 1.4;
      margin: 4px 0;
    }
    .error {
      color: var(--hpu-danger-text);
      font-size: 0.9rem;
      margin: 10px 0;
    }
    .grid2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .pet-card {
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-lg);
      padding: 12px;
      margin-bottom: 12px;
      background: var(--hpu-surface-raised);
    }
    .actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }
    .inline-actions {
      margin-top: 16px;
    }
    .tpl {
      margin: 12px 0;
    }
    .tpl h4 {
      margin: 0;
      font-size: 0.95rem;
    }
    .tpl-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid var(--hpu-border);
      padding-bottom: 4px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--hpu-border);
    }
    .row-check {
      flex: 1 1 12rem;
    }
    .row-qty {
      color: var(--hpu-text-muted);
      font-size: 0.85rem;
      white-space: nowrap;
    }
    .row-info {
      flex: 1 1 100%;
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding-left: 2rem;
      font-size: 0.75rem;
      color: var(--hpu-text-muted);
    }
    .ignored-row .row-name {
      flex: 1 1 auto;
      color: var(--hpu-text-muted);
    }
    .targets,
    .review-tpl ul {
      margin: 4px 0 8px;
      padding-left: 1.2rem;
    }
    .review-tpl h4 {
      margin-bottom: 2px;
    }
    @media (max-width: 720px) {
      .grid2 {
        grid-template-columns: 1fr;
      }
      .actions {
        justify-content: stretch;
      }
    }
  `}};Z([C({attribute:!1})],Q.prototype,`hass`,void 0),Z([C({attribute:!1})],Q.prototype,`configEntryId`,void 0),Z([C()],Q.prototype,`mode`,void 0),Z([C({attribute:!1})],Q.prototype,`prefill`,void 0),Z([C({type:Boolean})],Q.prototype,`modal`,void 0),Z([w()],Q.prototype,`_step`,void 0),Z([w()],Q.prototype,`_form`,void 0),Z([w()],Q.prototype,`_saved`,void 0),Z([w()],Q.prototype,`_showErrors`,void 0),Z([w()],Q.prototype,`_preview`,void 0),Z([w()],Q.prototype,`_texts`,void 0),Z([w()],Q.prototype,`_previewBusy`,void 0),Z([w()],Q.prototype,`_previewError`,void 0),Z([w()],Q.prototype,`_choice`,void 0),Z([w()],Q.prototype,`_ignoredOpen`,void 0),Z([w()],Q.prototype,`_busy`,void 0),Z([w()],Q.prototype,`_error`,void 0),customElements.get(`ready-home-wizard`)||customElements.define(`ready-home-wizard`,Q);var ia=`ready-home-panel`,aa=`/api/ready_home/brand`,oa=`${aa}/logo.png`,sa=`${aa}/logo@2x.png`,ca=`${aa}/dark_logo.png`,la=`${aa}/dark_logo@2x.png`,ua=6e3,da=!1;function fa(){da||(da=!0,wt(document))}var $=class extends S{constructor(...e){super(...e),this.narrow=!1,this._households=[],this._activeId=null,this._snapshot=null,this._settings=null,this._search=``,this._filterStatus=[],this._filterLocation=``,this._filterCategory=``,this._filterReadiness=``,this._sort=`name`,this._dialogOpen=!1,this._editing=null,this._form={},this._error=``,this._barcodeError=``,this._fieldErrors={},this._saving=!1,this._scanning=!1,this._pendingRemoveIds=[],this._completenessOpen=!1,this._moreOpen=!1,this._readinessOpen=!1,this._householdModal=null,this._wizardOpen=!1,this._wizardSession=0,this._templateNotice=``,this._templateNoticeTimer=null,this._unsub=null,this._unsubHouseholds=null,this._householdsStarted=!1,this._readyConnection=null,this._connecting=!1,this._generation=0,this._startingGeneration=null,this._savedHousehold=null,this._seenPending=[],this._connected=!1,this._phone=!1,this._width=0,this._phoneQuery=null,this._resize=null,this._scanHandle=null,this._viewHydrated=!1,this._localize=Xr(()=>this.hass),this._refreshHouseholds=async()=>{if(!this._connected||!this.hass)return;if(!this._householdsStarted){if(this._connecting)return;this._connecting=!0;let e=this._activeId;try{await this._startHouseholds()}finally{this._connecting=!1}this._connected&&e===null&&this._activeId!==null&&this._showHousehold(this._activeId);return}let e=null;try{e=await er(this.hass)}catch{return}this._connected&&e&&(this._applyHouseholds(e),await this._subscribeHouseholds())},this._onVisibilityChange=()=>{document.visibilityState===`visible`&&this._refreshHouseholds()},this._onPhoneChange=e=>{this._phone=e.matches},this._onHouseholds=e=>{this._connected&&this._applyHouseholds(e)},this._switchHousehold=e=>{if(e===this._activeId||!dr(this._households,e))return;this._savedHousehold=e;let t=this._households.some(t=>t.config_entry_id===e&&t.setup_pending===!0);this._seenPending=mr(this._households,t?[...this._seenPending,e]:this._seenPending),or(this.hass,e,this._seenPending),this._showHousehold(e)},this._onFilterChange=e=>{let{search:t,filters:n}=e.detail.value,r=e=>{let t=n[e];return(Array.isArray(t)?t[0]:t)??``};this._search=t;let i=n.status;this._filterStatus=Array.isArray(i)?i:i?[i]:[],this._filterLocation=r(`location`),this._filterCategory=r(`category`),this._filterReadiness=r(`readiness`),this._persistViewState()},this._toggleMore=()=>{this._moreOpen?this._closeMore():(this._moreOpen=!0,document.addEventListener(`click`,this._onDocumentClick),this.updateComplete.then(()=>this._moreItems()[0]?.focus()))},this._onDocumentClick=e=>{let t=this.shadowRoot?.querySelector(`.more`);t&&e.composedPath().includes(t)||this._closeMore({refocus:!1})},this._onMoreKeyDown=e=>{if(e.key!==`ArrowDown`&&e.key!==`ArrowUp`)return;let t=this._moreItems();t.length&&(e.preventDefault(),t[(t.indexOf(this.shadowRoot?.activeElement)+(e.key===`ArrowDown`?1:-1)+t.length)%t.length].focus())},this._closeHousehold=()=>{let e=this._householdModal;e&&(this._householdModal=null,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="${e}"]`)?.focus()))},this._openReadiness=()=>{this._readinessOpen=!0},this._closeReadiness=()=>{this._readinessOpen=!1,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="readiness"]`)?.focus())},this._openCompleteness=()=>{this._completenessOpen=!0},this._closeCompleteness=()=>{this._completenessOpen=!1,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="completeness"]`)?.focus())},this._closeWizard=()=>{this._wizardOpen=!1},this._onWizardDone=e=>{let{mode:t,result:n}=e.detail,r=e.target?.configEntryId??null;r===this._activeId&&(t===`add`?(this._wizardOpen=!1,n&&this._setTemplateNotice(this._t(`template.added_result`,{added:n.added_count,skipped:n.skipped_count}))):(this._households=this._households.map(e=>e.config_entry_id===r?{...e,setup_pending:!1}:e),n&&this._setTemplateNotice(this._t(`template.added_result`,{added:n.added_count,skipped:n.skipped_count}))))},this._openAdd=()=>{this._canWrite()&&(this._editing=null,this._form=this._blankForm(),this._fieldErrors={},this._error=``,this._barcodeError=``,this._dialogOpen=!0)},this._openEdit=e=>{this._editing=e;let t=Je.includes(e.unit)?e.unit:`piece`,n=e.contents_per_unit,r=e.contents_unit||``,i=e.calories_per_content;n==null&&e.liters_per_unit!=null&&(n=e.liters_per_unit,r=`liter`),i==null&&e.calories_per_unit!=null&&n==null&&(n=1,r||=`gram`,i=e.calories_per_unit),this._form={name:e.name,quantity:String(e.quantity),desired_quantity:String(e.desired_quantity),unit:t,location:e.location,category:e.category,priority:e.priority,notes:e.notes||``,barcode:e.barcode||``,expiry_date:e.expiry_date||``,contents_per_unit:n==null?``:String(n),contents_unit:r,calories_per_content:i==null?``:String(i)},this._fieldErrors={},this._error=``,this._barcodeError=``,this._dialogOpen=!0},this._closeDialog=()=>{this._abortScan(),this._dialogOpen=!1,this._fieldErrors={},this._error=``,this._barcodeError=``},this._onWindowKeyDown=e=>{e.key===`Escape`&&this._moreOpen&&(e.preventDefault(),this._closeMore())}}connectedCallback(){super.connectedCallback(),this._connected=!0,fa(),window.addEventListener(`keydown`,this._onWindowKeyDown),document.addEventListener(`visibilitychange`,this._onVisibilityChange),this._watchLayout(),this._connect()}disconnectedCallback(){super.disconnectedCallback(),this._connected=!1,window.removeEventListener(`keydown`,this._onWindowKeyDown),document.removeEventListener(`visibilitychange`,this._onVisibilityChange),this._stopWatchingReconnect(),this._stopWatchingLayout(),document.removeEventListener(`click`,this._onDocumentClick),this._abortScan(),this._setTemplateNotice(``),this._stopInventory(),this._unsubHouseholds?.(),this._unsubHouseholds=null,this._householdsStarted=!1}willUpdate(e){e.has(`hass`)&&this.hass&&(Jn(this,this.hass.themes),zt({language:this.hass.language}))}updated(e){e.has(`hass`)&&this.hass&&!this._unsub&&this._connected&&this._connect()}async _connect(){if(!(!this.hass||this._unsub||this._connecting||this._startingGeneration!==null)){this._connecting=!0;try{await this._startHouseholds(),this._connected&&!this._unsub&&await this._startInventory()}finally{this._connecting=!1}}}async _startHouseholds(){if(this._householdsStarted)return;let e=null;try{e=await er(this.hass)}catch{e=null}if(this._connected){if(e?.length){let t=await ar(this.hass);this._savedHousehold=t.household,this._households=e;let n=this._activeId?null:pr(e,t.seen);this._seenPending=hr(e,t.seen),n?(this._savedHousehold=n,this._activeId=n,or(this.hass,n,this._seenPending)):(this._activeId=fr(e,this._savedHousehold,this._activeId),this._seenPending.length!==t.seen.length&&or(this.hass,t.household,this._seenPending)),si(ur(e)),this._householdsStarted=!0,this._watchReconnect(),await this._subscribeHouseholds()}this._restoreViewState()}}async _subscribeHouseholds(){if(!this._unsubHouseholds&&this._connected)try{let e=await tr(this.hass,this._onHouseholds);if(!this._connected||this._unsubHouseholds){e();return}this._unsubHouseholds=e}catch{}}_watchLayout(){this._phoneQuery=window.matchMedia?.(`(max-width: 720px)`)??null,this._phone=this._phoneQuery?.matches??!1,this._phoneQuery?.addEventListener?.(`change`,this._onPhoneChange),typeof ResizeObserver<`u`&&(this._resize=new ResizeObserver(e=>{this._width=Math.round(e[e.length-1]?.contentRect.width??0)}),this._resize.observe(this))}_stopWatchingLayout(){this._phoneQuery?.removeEventListener?.(`change`,this._onPhoneChange),this._phoneQuery=null,this._resize?.disconnect(),this._resize=null}_watchReconnect(){this._stopWatchingReconnect();let e=this.hass?.connection;e?.addEventListener&&(e.addEventListener(`ready`,this._refreshHouseholds),this._readyConnection=e)}_stopWatchingReconnect(){this._readyConnection?.removeEventListener?.(`ready`,this._refreshHouseholds),this._readyConnection=null}_applyHouseholds(e){if(!e.length||JSON.stringify(e)===JSON.stringify(this._households))return;let t=this._households.find(e=>e.config_entry_id===this._activeId)?.loaded;this._households=e;let n=fr(e,this._savedHousehold,this._activeId);if(n!==this._activeId){this._showHousehold(n);return}let r=e.find(e=>e.config_entry_id===n)?.loaded;t===!1&&r!==!1&&(this._stopInventory(),this._startInventory())}async _startInventory(){this._unsub?.(),this._unsub=null;let e=++this._generation;this._startingGeneration=e;let t=this._activeId;try{let n=await Xn(this.hass,t);if(e!==this._generation)return;this._settings=n;let r=await Zn(this.hass,t=>{e===this._generation&&this._applySnapshot(t)},t);if(e!==this._generation){r();return}this._unsub=r,this._error=``}catch(t){e===this._generation&&(this._error=P(t))}finally{this._startingGeneration===e&&(this._startingGeneration=null)}}_stopInventory(){this._generation++,this._startingGeneration=null,this._unsub?.(),this._unsub=null,this._snapshot=null,this._settings=null,this._pendingRemoveIds=[]}_showHousehold(e){this._closeOverlaysForSwitch(),this._stopInventory(),this._activeId=e,this._restoreViewState(),this._startInventory()}_closeOverlaysForSwitch(){this._closeMore({refocus:!1}),this._abortScan(),this._dialogOpen=!1,this._editing=null,this._fieldErrors={},this._barcodeError=``,this._completenessOpen=!1,this._readinessOpen=!1,this._householdModal=null,this._wizardOpen=!1,this._wizardSession++,this._setTemplateNotice(``),this._error=``}_serviceData(e){return this._activeId?{...e,config_entry_id:this._activeId}:e}_canWrite(){return this.hass?.user?.is_admin===!0}_viewKey(){return this._activeId??`default`}_restoreViewState(){let e=ai.load(this._viewKey());this._search=e.search,this._filterStatus=e.filterStatus,this._filterLocation=e.filterLocation,this._filterCategory=e.filterCategory,this._filterReadiness=e.filterReadiness,this._sort=e.sort,this._viewHydrated=!0}_persistViewState(){this._viewHydrated&&ai.save(this._viewKey(),{search:this._search,filterStatus:this._filterStatus,filterLocation:this._filterLocation,filterCategory:this._filterCategory,filterReadiness:this._filterReadiness,sort:this._sort})}_applySnapshot(e){if(this._snapshot=e,e.settings&&(this._settings=e.settings),!this._pendingRemoveIds.length)return;let t=new Set(e.items.map(e=>e.id)),n=this._pendingRemoveIds.filter(e=>t.has(e));n.length!==this._pendingRemoveIds.length&&(this._pendingRemoveIds=n)}_isRemovePending(e){return this._pendingRemoveIds.includes(e)}get _assessment(){return this._snapshot?.assessment??{}}get _bucketCounts(){let e=this._snapshot?.buckets;return{expired:e?.expired.length??0,expiring:(e?.within_urgent.length??0)+(e?.within_expiring.length??0),low_stock:e?.low_stock.length??0}}_readinessKind(e){return Mr(e,this._settings)}get _items(){return Gr(this._snapshot?.items??[],this._snapshot?.buckets,this._settings,{search:this._search,filterStatus:this._filterStatus,filterLocation:this._filterLocation,filterCategory:this._filterCategory,filterReadiness:this._filterReadiness,sort:this._sort})}_itemStatus(e){return Wr(e,this._snapshot?.buckets)}_t(e,t){return this._localize(e,t)}_statusLabel(e){return Zr(this._localize,e)}_filterDefs(){let e=this._bucketCounts,t=Kr(this._settings?.locations??[]),n=Kr(this._settings?.categories??[]),r=e=>e.map(e=>({value:e,label:e}));return[{key:`status`,label:this._t(`filter.status_label`),multiple:!0,options:[{value:`expired`,label:this._t(`status.expired`),count:e.expired},{value:`expiring`,label:this._t(`status.expiring`),count:e.expiring},{value:`low_stock`,label:this._t(`status.low`),count:e.low_stock}]},{key:`location`,label:this._t(`field.location`),type:`select`,searchable:!0,searchMode:`list`,options:r(t)},{key:`category`,label:this._t(`field.category`),type:`select`,searchable:!0,searchMode:`list`,options:r(n)},{key:`readiness`,label:this._t(`filter.readiness_label`),options:[{value:`water`,label:this._t(`filter.readiness_water`)},{value:`food`,label:this._t(`filter.readiness_food`)},{value:`pet_food`,label:this._t(`filter.readiness_pet_food`)},{value:`none`,label:this._t(`filter.readiness_none`)}]}]}get _filterValue(){let e={};return this._filterStatus.length&&(e.status=this._filterStatus),this._filterLocation&&(e.location=this._filterLocation),this._filterCategory&&(e.category=this._filterCategory),this._filterReadiness&&(e.readiness=this._filterReadiness),{search:this._search,filters:e}}_pct(e){return e==null||Number.isNaN(Number(e))?`—`:`${Math.round(Number(e))}%`}_completenessPercent(){let e=this._snapshot?.completeness?.overall_percent;return e==null||Number.isNaN(Number(e))?null:Number(e)}_formatHours(e){if(e==null||Number.isNaN(Number(e)))return`—`;let t=Math.max(0,Math.round(Number(e)));return t<48?`${t}h`:`${Math.round(t/24)}d`}_formatAmount(e,t){if(e==null||Number.isNaN(Number(e)))return`—`;let n=Number(e);return`${Math.abs(n-Math.round(n))<.05?Math.round(n):Math.round(n*10)/10} ${t}`}_durationHours(){return this._assessment.duration_hours??this._settings?.duration_hours??72}_cardTone(e){let t=ci(e,this._durationHours());return t===`ok`?`success`:t===`warn`?`warning`:t===`bad`?`danger`:`primary`}_completenessTone(e){return e<20?`danger`:e>90?`success`:`warning`}_detailTone(e){let t=ci(e,this._durationHours());return t===`bad`?`danger`:t===`warn`?`warning`:void 0}_formatDate(e){if(!e)return`—`;let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e.trim());if(!t)return e;let n=new Date(Number(t[1]),Number(t[2])-1,Number(t[3]));if(Number.isNaN(n.getTime()))return e;let r=this.hass?.locale,i=r?.language||this.hass?.language||navigator.language||`en`,a=r?.date_format??`language`,o=a===`system`?void 0:i,s=new Intl.DateTimeFormat(o,{year:`numeric`,month:`numeric`,day:`numeric`});if(a===`language`||a===`system`)return s.format(n);let c=s.formatToParts(n),l=c.find(e=>e.type===`literal`)?.value??`/`,u=c.find(e=>e.type===`day`)?.value??``,d=c.find(e=>e.type===`month`)?.value??``,f=c.find(e=>e.type===`year`)?.value??``,p=c[c.length-1],m=p?.type===`literal`?p.value:``;return a===`DMY`?`${u}${l}${d}${l}${f}${m}`:a===`MDY`?`${d}${l}${u}${l}${f}${m}`:`${f}${l}${d}${l}${u}${m}`}_optionList(e,t){return Kr(e,t)}_runHeaderAction(e){switch(e){case`scan`:this._scanFromPanel();break;case`add_from_template`:this._openWizard();break;case`push_restock`:this._pushRestock();break;case`add_item`:this._openAdd()}}_headerActionLabel(e){return this._t(`action.${e}`)}_renderHeaderActions(){if(this._isPending())return x;let{buttons:e,menu:t}=qr({canWrite:this._canWrite(),narrow:this.narrow,hasRestockList:!!this._settings?.todo_entity_id});return y`
      ${e.map(e=>this._mdButton(this._headerActionLabel(e),{variant:e===`add_item`?`filled`:`outlined`,disabled:e===`scan`&&this._scanning,onClick:()=>this._runHeaderAction(e)}))}
      ${t.length?this._renderMoreMenu(t):x}
    `}_renderMoreMenu(e){return y`
      <div class="more">
        <hpu-icon-button class="more-btn"
          path=${He}
          label=${this._t(`action.more`)}
          haspopup="menu"
          expanded=${this._moreOpen?`true`:`false`}
          @hpu-click=${this._toggleMore}
        ></hpu-icon-button>
        ${this._moreOpen?y`
              <div
                class="more-menu"
                role="menu"
                @keydown=${this._onMoreKeyDown}
              >
                ${e.map(e=>y`
                    <button
                      type="button"
                      class="more-item"
                      role="menuitem"
                      ?disabled=${e===`scan`&&this._scanning}
                      @click=${()=>{this._closeMore(),this._runHeaderAction(e)}}
                    >
                      ${this._headerActionLabel(e)}
                    </button>
                  `)}
              </div>
            `:x}
      </div>
    `}_closeMore(e={refocus:!0}){this._moreOpen&&(this._moreOpen=!1,document.removeEventListener(`click`,this._onDocumentClick),e.refocus!==!1&&this.updateComplete.then(()=>this.shadowRoot?.querySelector(`.more-btn`)?.focus()))}_moreItems(){return Array.from(this.shadowRoot?.querySelectorAll(`.more-menu [role="menuitem"]:not([disabled])`)??[])}_mdButton(e,t){let n=t.variant??`outlined`,r=n===`danger-text`;return y`
      <hpu-button
        variant=${r?`text`:n}
        tone=${r?`danger`:`primary`}
        ?disabled=${t.disabled??!1}
        @hpu-click=${t.onClick}
        >${e}</hpu-button
      >
    `}render(){let e=this._items,t=this._assessment,n=t.overall_percent,r=t.water_percent,i=t.food_percent,a=this._completenessPercent(),o=t.supply_hours,s=t.water_supply_hours,c=t.food_supply_hours,l=t.pet_food_target,u=l!=null&&l>0,d=t.pet_food_supply_hours,f=this._isPending(),p=this.hass?.themes?.darkMode===!0,m=p?ca:oa,ee=p?`${ca} 1x, ${la} 2x`:`${oa} 1x, ${sa} 2x`,h=e=>y`<img
      slot=${e?`brand`:x}
      class="brand-logo"
      src=${m}
      srcset=${ee}
      alt="Ready Home"
    />`,te=e=>Cr({households:this._households,activeId:this._activeId,language:this.hass?.language??`en`,t:(e,t)=>this._t(e,t),onChange:this._switchHousehold,compact:e}),ne=this._households.length>=2&&xr({phone:this._phone,buttons:qr({canWrite:this._canWrite(),narrow:this.narrow,hasRestockList:!!this._settings?.todo_entity_id}).buttons.length,width:this._width})===`header`;return y`
      <div class="page">
        <hpu-page
          heading="Ready Home"
          width="full"
          ?narrow=${this.narrow}
        >
          ${ne?y`<span slot="brand" class="brand">${h(!1)}${te(!0)}</span>`:h(!0)}
          <div slot="toolbar" class="header-actions">
            ${this._renderHeaderActions()}
          </div>

          ${ne?x:te(!1)}

          ${f?this._renderPending():y`
          <hpu-grid class="stats" gap="3">
            <hpu-stat-card
              data-stat="readiness"
              label=${this._t(`stat.readiness`)}
              value=${this._pct(n)}
              detail=${this._formatHours(o)}
              detail-tone=${this._detailTone(o)??x}
              tone=${this._cardTone(o)}
              accent="start"
              .icon=${Ue}
              clickable
              haspopup="dialog"
              accessible-label=${this._t(`readiness.open`)}
              @hpu-activate=${this._openReadiness}
            ></hpu-stat-card>
            <hpu-stat-card
              data-stat="water"
              label=${this._t(`stat.water`)}
              value=${this._formatAmount(t.water_on_hand,`L`)}
              meta=${`${this._pct(r)} · ${this._formatAmount(t.water_target,`L`)}`}
              detail=${this._formatHours(s)}
              detail-tone=${this._detailTone(s)??x}
              tone=${this._cardTone(s)}
              accent="start"
              .icon=${We}
              clickable
              haspopup="dialog"
              accessible-label=${this._t(`household.open_water`)}
              @hpu-activate=${()=>this._openHousehold(`water`)}
            ></hpu-stat-card>
            <hpu-stat-card
              data-stat="food"
              label=${this._t(`stat.food`)}
              value=${this._formatAmount(t.food_on_hand,`kcal`)}
              meta=${`${this._pct(i)} · ${this._formatAmount(t.food_target,`kcal`)}`}
              detail=${this._formatHours(c)}
              detail-tone=${this._detailTone(c)??x}
              tone=${this._cardTone(c)}
              accent="start"
              .icon=${Ge}
              clickable
              haspopup="dialog"
              accessible-label=${this._t(`household.open_food`)}
              @hpu-activate=${()=>this._openHousehold(`food`)}
            ></hpu-stat-card>
            ${u?y`
                  <hpu-stat-card
                    data-stat="pet_food"
                    label=${this._t(`stat.pet_food`)}
                    value=${this._formatAmount(t.pet_food_on_hand,`g`)}
                    meta=${`${this._pct(t.pet_food_percent)} · ${this._formatAmount(l,`g`)}`}
                    detail=${this._formatHours(d)}
                    detail-tone=${this._detailTone(d)??x}
                    tone=${this._cardTone(d)}
                    accent="start"
                    .icon=${Ke}
                    clickable
                    haspopup="dialog"
                    accessible-label=${this._t(`household.open_pet_food`)}
                    @hpu-activate=${()=>this._openHousehold(`pet_food`)}
                  ></hpu-stat-card>
                `:x}
            ${a==null?x:y`
                  <hpu-stat-card
                    data-stat="completeness"
                    label=${this._t(`stat.completeness`)}
                    value=${this._pct(a)}
                    tone=${this._completenessTone(a)}
                    accent="start"
                    .icon=${qe}
                    clickable
                    haspopup="dialog"
                    accessible-label=${this._t(`completeness.open`)}
                    @hpu-activate=${this._openCompleteness}
                  ></hpu-stat-card>
                `}
          </hpu-grid>

          <section class="inventory">
            <div class="toolbar">
              <div class="toolbar-row">
                <hpu-filter-bar
                  class="filter-bar"
                  .filters=${this._filterDefs()}
                  .value=${this._filterValue}
                  search-label=${this._t(`filter.search_placeholder`)}
                  search-placeholder=${this._t(`filter.search_placeholder`)}
                  @hpu-filter-change=${this._onFilterChange}
                ></hpu-filter-bar>
                <hpu-select
                  class="sort"
                  hide-label
                  label=${this._t(`filter.sort`)}
                  .options=${ti.map(e=>({value:e,label:`${this._t(`filter.sort`)}: ${e}`}))}
                  .value=${this._sort}
                  @hpu-change=${e=>{this._sort=e.detail.value,this._persistViewState()}}
                ></hpu-select>
              </div>
              <div class="inventory-meta">
                <span class="item-count"
                  >${e.length}/${this._snapshot?.items.length??0}</span
                >
              </div>
            </div>

            ${this._templateNotice?y`<div class="field-hint" role="status">${this._templateNotice}</div>`:x}
            ${this._error?y`<div class="error" role="alert">${this._error}</div>`:x}

            <hpu-data-table
              class="inventory-table"
              empty-cell="—"
              label=${this._t(`action.inventory`)}
              manual-sort
              rows-clickable
              ?loading=${!this._snapshot}
              .columns=${this._columns()}
              .rows=${e}
              @hpu-row-click=${e=>this._openEdit(e.detail.row)}
            >
              ${this._renderEmpty()}
            </hpu-data-table>
          </section>
          `}
        </hpu-page>
      </div>

      <div class="overlays"></div>
      ${this._dialogOpen?Ci(this):x}
      ${this._completenessOpen?ui(this):x}
      ${this._readinessOpen?li(this):x}
      ${this._householdModal?_i(this,this._householdModal):x}
      ${this._wizardOpen&&!f?y`<ready-home-wizard
            .hass=${this.hass}
            .configEntryId=${this._activeId}
            .prefill=${this._settings}
            mode="add"
            modal
            data-session=${this._wizardSession}
            @wizard-done=${this._onWizardDone}
            @wizard-close=${this._closeWizard}
          ></ready-home-wizard>`:x}
    `}_renderPending(){return this._canWrite()?gt(`${this._activeId}:${this._wizardSession}`,y`<ready-home-wizard
        .hass=${this.hass}
        .configEntryId=${this._activeId}
        mode="first"
        @wizard-done=${this._onWizardDone}
      ></ready-home-wizard>`):Ei(this)}_renderEmpty(){return y`
      <div slot="empty" class="empty">
        No items match.
        ${this._canWrite()?y`
              <div class="empty-actions">
                ${this._mdButton(`Scan`,{variant:`outlined`,disabled:this._scanning,onClick:()=>void this._scanFromPanel()})}
                ${this._mdButton(`Add an item`,{variant:`text`,onClick:this._openAdd})}
              </div>
            `:x}
      </div>
    `}_qtyText(e){let t=e.desired_quantity?` / ${e.desired_quantity}`:``;return`${e.quantity}${t} ${e.unit}`}_renderMeasure(e){return Vr(e,this._readinessKind(e.category))}_contentsToLiters(e,t){return Ir(e,t)}_formatMeasureNumber(e){let t=Number(e);return Number.isNaN(t)?`—`:Math.abs(t-Math.round(t))<.05?String(Math.round(t)):String(Math.round(t*100)/100)}_contentsUnitLabel(e){return Ze(e||`unit`)}_formTotalContents(){let e=this._parseDecimal(this._form.quantity||`0`),t=this._parseDecimal(this._form.contents_per_unit||``);return!this._form.contents_per_unit||Number.isNaN(t)?null:e*t}_formTotalCalories(){let e=this._formTotalContents(),t=this._parseDecimal(this._form.calories_per_content||``);return e==null||!this._form.calories_per_content||Number.isNaN(t)?null:e*t}_formTotalLiters(){let e=this._formTotalContents();return e==null||!this._form.contents_unit?null:this._contentsToLiters(e,this._form.contents_unit)}_validateForm(){let e=this._form,t={};(e.name||``).trim()||(t.name=`Name is required`),(e.location||``).trim()||(t.location=`Location is required`),(e.category||``).trim()||(t.category=`Category is required`);let n=this._parseDecimal(e.quantity);(e.quantity===``||Number.isNaN(n)||n<0)&&(t.quantity=`Enter a valid quantity`);let r=(e.desired_quantity||``).trim();return r!==``&&Number.isNaN(this._parseDecimal(r))&&(t.desired_quantity=`Enter a valid quantity`),(e.unit||``).trim()||(t.unit=`Unit is required`),Object.assign(t,Hr(this._formReadiness(),{contents_per_unit:e.contents_per_unit||``,contents_unit:e.contents_unit||``,calories_per_content:e.calories_per_content||``})),t}_renderStatusBadge(e){return e?y`<hpu-badge tone=${e===`expired`?`danger`:e===`low`?`info`:`warning`} size="sm"
      >${this._statusLabel(e)}</hpu-badge
    >`:null}_openHousehold(e){this._householdModal=e}_columns(){let e=this._canWrite();return[{key:`name`,label:`Name`,primary:!0},{key:`status`,label:`Status`,nowrap:!0,render:e=>this._renderStatusBadge(this._itemStatus(e))},{key:`quantity`,label:`Quantity`,nowrap:!0,render:e=>this._qtyText(e)},{key:`measure`,label:`L / kcal`,render:e=>this._renderMeasure(e)||null},{key:`location`,label:`Location`,render:e=>e.location||null},{key:`category`,label:`Category`,render:e=>e.category||null},{key:`expiry_date`,label:`Expiry`,nowrap:!0,render:e=>e.expiry_date?this._formatDate(e.expiry_date):null},{key:`actions`,label:`Actions`,align:`end`,nowrap:!0,render:t=>y`
          ${this._mdButton(e?`Edit`:`View`,{variant:`outlined`,onClick:()=>this._openEdit(t)})}
          ${e?this._mdButton(`Remove`,{variant:`danger-text`,disabled:this._isRemovePending(t.id),onClick:()=>void this._remove(t)}):x}
        `}]}_formReadiness(){return this._readinessKind(this._form.category||``)}_showCaloriesField(){return Nr(this._formReadiness())}_onField(e){return t=>{let n=t.detail.value;if(this._form={...this._form,[e]:n},e===`barcode`&&this._barcodeError&&(this._barcodeError=``),this._fieldErrors[e]){let t={...this._fieldErrors};delete t[e],this._fieldErrors=t}}}_parseDecimal(e){return J(e)}_blankForm(){return{name:``,quantity:`1`,desired_quantity:`0`,unit:`piece`,location:``,category:``,priority:`important`,notes:``,barcode:``,expiry_date:``,contents_per_unit:``,contents_unit:``,calories_per_content:``}}_openWizard(){this.hass&&this._canWrite()&&!this._isPending()&&(this._error=``,this._setTemplateNotice(``),this._wizardOpen=!0)}_setTemplateNotice(e){this._templateNoticeTimer&&clearTimeout(this._templateNoticeTimer),this._templateNoticeTimer=null,this._templateNotice=e,e&&(this._templateNoticeTimer=setTimeout(()=>{this._templateNotice=``,this._templateNoticeTimer=null},ua))}_isPending(){return this._households.some(e=>e.config_entry_id===this._activeId&&e.setup_pending===!0)}async _pushRestock(){if(this.hass){this._error=``;try{await this.hass.callService(`ready_home`,`push_restock_list`,this._serviceData({})),this._toast(this._t(`toast.restock_pushed`),`success`)}catch(e){this._error=P(e),this._toast(this._error,`danger`)}}}_abortScan(){let e=this._scanHandle;this._scanHandle=null,e?.abort()}async _remove(e){if(this._canWrite()&&!this._isRemovePending(e.id)&&await Nn({title:this._t(`confirm.remove_title`),message:this._t(`confirm.remove_message`,{name:e.name}),tone:`danger`,initialFocus:`confirm`,confirmLabel:this._t(`action.remove`),cancelLabel:this._t(`action.cancel`),host:this._overlayHost()})){this._pendingRemoveIds=[...this._pendingRemoveIds,e.id],this._error=``;try{await this.hass.callService(`ready_home`,`remove_item`,this._serviceData({item_id:e.id})),this._toast(this._t(`toast.removed`,{name:e.name}),`success`)}catch(t){this._pendingRemoveIds=this._pendingRemoveIds.filter(t=>t!==e.id),this._error=P(t),this._toast(this._error,`danger`)}}}_toast(e,t){qn({message:e,tone:t,host:this._overlayHost()})}_overlayHost(){return this.shadowRoot?.querySelector(`.overlays`)??void 0}async _save(){if(!this._canWrite())return;let e=this._validateForm();if(this._fieldErrors=e,Object.keys(e).length)return;let t=this._form,n=(t.name||``).trim(),r=this._formReadiness(),i={quantity:this._parseDecimal(t.quantity||`0`),desired_quantity:this._parseDecimal(t.desired_quantity||`0`),unit:t.unit||`piece`,location:t.location||``,category:t.category||``,priority:t.priority||`important`,barcode:t.barcode||``,notes:t.notes||``};t.expiry_date&&(i.expiry_date=t.expiry_date),Object.assign(i,Ur(r,{contents_per_unit:t.contents_per_unit||``,contents_unit:t.contents_unit||``,calories_per_content:t.calories_per_content||``})),this._saving=!0,this._error=``;try{this._editing?await this.hass.callService(`ready_home`,`update_item`,this._serviceData({item_id:this._editing.id,new_name:n,...i})):await this.hass.callService(`ready_home`,`add_item`,this._serviceData({name:n,...i})),this._dialogOpen=!1,this._fieldErrors={},this._barcodeError=``,this._toast(this._t(`toast.saved`,{name:n}),`success`)}catch(e){this._error=P(e),this._toast(this._error,`danger`)}finally{this._saving=!1}}async _lookupBarcode(){if(!this._canWrite())return;let e=this._form.barcode?.trim();if(e){this._scanning=!0,this._barcodeError=``,this._error=``;try{let t=await Qn(this.hass,e),n=this._settings?.food_categories?.[0]?.trim()||`Food`;this._form=kr(this._form,t,n)}catch(e){this._barcodeError=Ar(e)?jr:`Barcode lookup failed: ${P(e)}`}finally{this._scanning=!1}}}async _scanFromPanel(){if(!this._canWrite())return;if(!Dr(this.hass)){this._openAdd(),this._barcodeError=this._t(`companion.scan_needed`);return}this._scanning=!0,this._error=``,this._barcodeError=``,this._abortScan();let e=Or(this.hass);this._scanHandle=e;try{let t=await e.done;if(this._scanHandle===e&&(this._scanHandle=null),!t)return;this._openAdd(),this._form={...this._form,barcode:t},this._scanning=!1,await this._lookupBarcode()}catch(t){this._scanHandle===e&&(this._scanHandle=null),this._openAdd(),this._barcodeError=`Camera scan failed: ${P(t)}`}finally{this._scanning=!1}}async _scanBarcode(){if(!this._canWrite())return;if(!Dr(this.hass)){this._barcodeError=this._t(`companion.scan_needed`);return}this._scanning=!0,this._barcodeError=``,this._error=``,this._abortScan();let e=Or(this.hass);this._scanHandle=e;try{let t=await e.done;if(this._scanHandle===e&&(this._scanHandle=null),!t)return;this._form={...this._form,barcode:t},this._scanning=!1,await this._lookupBarcode()}catch(t){this._scanHandle===e&&(this._scanHandle=null),this._barcodeError=`Camera scan failed: ${P(t)}`}finally{this._scanning=!1}}static{this.styles=Qe}};Z([C({attribute:!1})],$.prototype,`hass`,void 0),Z([C({type:Boolean})],$.prototype,`narrow`,void 0),Z([C({attribute:!1})],$.prototype,`panel`,void 0),Z([w()],$.prototype,`_households`,void 0),Z([w()],$.prototype,`_activeId`,void 0),Z([w()],$.prototype,`_snapshot`,void 0),Z([w()],$.prototype,`_settings`,void 0),Z([w()],$.prototype,`_search`,void 0),Z([w()],$.prototype,`_filterStatus`,void 0),Z([w()],$.prototype,`_filterLocation`,void 0),Z([w()],$.prototype,`_filterCategory`,void 0),Z([w()],$.prototype,`_filterReadiness`,void 0),Z([w()],$.prototype,`_sort`,void 0),Z([w()],$.prototype,`_dialogOpen`,void 0),Z([w()],$.prototype,`_editing`,void 0),Z([w()],$.prototype,`_form`,void 0),Z([w()],$.prototype,`_error`,void 0),Z([w()],$.prototype,`_barcodeError`,void 0),Z([w()],$.prototype,`_fieldErrors`,void 0),Z([w()],$.prototype,`_saving`,void 0),Z([w()],$.prototype,`_scanning`,void 0),Z([w()],$.prototype,`_pendingRemoveIds`,void 0),Z([w()],$.prototype,`_completenessOpen`,void 0),Z([w()],$.prototype,`_moreOpen`,void 0),Z([w()],$.prototype,`_readinessOpen`,void 0),Z([w()],$.prototype,`_householdModal`,void 0),Z([w()],$.prototype,`_wizardOpen`,void 0),Z([w()],$.prototype,`_templateNotice`,void 0),Z([w()],$.prototype,`_phone`,void 0),Z([w()],$.prototype,`_width`,void 0);try{customElements.define(ia,$)}catch{}
//# sourceMappingURL=ready-home-panel.js.map