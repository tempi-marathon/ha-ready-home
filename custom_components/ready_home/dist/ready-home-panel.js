var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,ee=globalThis,te=ee.trustedTypes,ne=te?te.emptyScript:``,re=ee.reactiveElementPolyfillSupport,ie=(e,t)=>e,ae={toAttribute(e,t){switch(t){case Boolean:e=e?ne:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),ee.litPropertyMetadata??=new WeakMap;var ce=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(ie(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ie(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ae:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ae:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};ce.elementStyles=[],ce.shadowRootOptions={mode:`open`},ce[ie(`elementProperties`)]=new Map,ce[ie(`finalized`)]=new Map,re?.({ReactiveElement:ce}),(ee.reactiveElementVersions??=[]).push(`2.1.2`);var le=globalThis,ue=e=>e,de=le.trustedTypes,fe=de?de.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,pe=`$lit$`,h=`lit$${Math.random().toFixed(9).slice(2)}$`,me=`?`+h,he=`<${me}>`,ge=document,_e=()=>ge.createComment(``),et=e=>e===null||typeof e!=`object`&&typeof e!=`function`,tt=Array.isArray,nt=e=>tt(e)||typeof e?.[Symbol.iterator]==`function`,rt=`[ 	
\f\r]`,it=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,at=/-->/g,ot=/>/g,st=RegExp(`>|${rt}(?:([^\\s"'>=/]+)(${rt}*=${rt}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`,`g`),ct=/'/g,lt=/"/g,ut=/^(?:script|style|textarea|title)$/i,g=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),_=Symbol.for(`lit-noChange`),v=Symbol.for(`lit-nothing`),dt=new WeakMap,ft=ge.createTreeWalker(ge,129);function pt(e,t){if(!tt(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return fe===void 0?t:fe.createHTML(t)}var mt=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=it;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===it?c[1]===`!--`?o=at:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=st):(ut.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=st):o=ot:o===st?c[0]===`>`?(o=i??it,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?st:c[3]===`"`?lt:ct):o===lt||o===ct?o=st:o===at||o===ot?o=it:(o=st,i=void 0);let d=o===st&&e[t+1].startsWith(`/>`)?` `:``;a+=o===it?n+he:l>=0?(r.push(s),n.slice(0,l)+pe+n.slice(l)+h+d):n+h+(l===-2?t:d)}return[pt(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},ht=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=mt(t,n);if(this.el=e.createElement(l,r),ft.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=ft.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(pe)){let t=u[o++],n=i.getAttribute(e).split(h),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?nn:r[1]===`?`?rn:r[1]===`@`?an:tn}),i.removeAttribute(e)}else e.startsWith(h)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(ut.test(i.tagName)){let e=i.textContent.split(h),t=e.length-1;if(t>0){i.textContent=de?de.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],_e()),ft.nextNode(),c.push({type:2,index:++a});i.append(e[t],_e())}}}else if(i.nodeType===8){if(i.data===me)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(h,e+1))!==-1;)c.push({type:7,index:a}),e+=h.length-1}}a++}}static createElement(e,t){let n=ge.createElement(`template`);return n.innerHTML=e,n}};function gt(e,t,n=e,r){if(t===_)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=et(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=gt(e,i._$AS(e,t.values),i,r)),t}var _t=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ge).importNode(t,!0);ft.currentNode=r;let i=ft.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new en(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new on(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=ft.nextNode(),a++)}return ft.currentNode=ge,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},en=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=gt(this,e,t),et(e)?e===v||e==null||e===``?(this._$AH!==v&&this._$AR(),this._$AH=v):e!==this._$AH&&e!==_&&this._(e):e._$litType$===void 0?e.nodeType===void 0?nt(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==v&&et(this._$AH)?this._$AA.nextSibling.data=e:this.T(ge.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=ht.createElement(pt(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new _t(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=dt.get(e.strings);return t===void 0&&dt.set(e.strings,t=new ht(e)),t}k(t){tt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(_e()),this.O(_e()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ue(e).nextSibling;ue(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},tn=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=v,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=v}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=gt(this,e,t,0),(a=!et(e)||e!==this._$AH&&e!==_)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=gt(this,r[n+o],t,o))===_&&(s=this._$AH[o]),a||=!et(s)||s!==this._$AH[o],s===v?e=v:e!==v&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},nn=class extends tn{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===v?void 0:e}},rn=class extends tn{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==v)}},an=class extends tn{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=gt(this,e,t,0)??v)===_)return;let n=this._$AH,r=e===v&&n!==v||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==v&&(n===v||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},on=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){gt(this,e)}},sn={M:pe,P:h,A:me,C:1,L:mt,R:_t,D:nt,V:gt,I:en,H:tn,N:rn,U:an,B:nn,F:on};(0,le.litHtmlPolyfillSupport)?.(ht,en),(le.litHtmlVersions??=[]).push(`3.3.3`);var cn=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new en(t.insertBefore(_e(),e),e,void 0,n??{})}return i._$AI(e),i},ln=globalThis,y=class extends ce{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=cn(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};y._$litElement$=!0,y.finalized=!0,ln.litElementHydrateSupport?.({LitElement:y}),(0,ln.litElementPolyfillSupport)?.({LitElement:y}),(ln.litElementVersions??=[]).push(`4.2.2`);var un=`M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z`,dn=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`,fn=`M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z`,pn=`M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z`,mn=`M18.06 23H19.72C20.56 23 21.25 22.35 21.35 21.53L23 5.05H18V1H16.03V5.05H11.06L11.36 7.39C13.07 7.86 14.67 8.71 15.63 9.65C17.07 11.07 18.06 12.54 18.06 14.94V23M1 22V21H16.03V22C16.03 22.54 15.58 23 15 23H2C1.45 23 1 22.54 1 22M16.03 15C16.03 7 1 7 1 15H16.03M1 17H16V19H1V17Z`,hn=`M8.35,3C9.53,2.83 10.78,4.12 11.14,5.9C11.5,7.67 10.85,9.25 9.67,9.43C8.5,9.61 7.24,8.32 6.88,6.54C6.5,4.77 7.17,3.19 8.35,3M15.5,3C16.69,3.19 17.35,4.77 17,6.54C16.62,8.32 15.37,9.61 14.19,9.43C13,9.25 12.35,7.67 12.71,5.9C13.08,4.12 14.33,2.83 15.5,3M3,7.6C4.14,7.11 5.69,8 6.5,9.55C7.26,11.13 7,12.79 5.87,13.28C4.74,13.77 3.2,12.89 2.41,11.32C1.62,9.75 1.9,8.08 3,7.6M21,7.6C22.1,8.08 22.38,9.75 21.59,11.32C20.8,12.89 19.26,13.77 18.13,13.28C17,12.79 16.74,11.13 17.5,9.55C18.31,8 19.86,7.11 21,7.6M19.33,18.38C19.37,19.32 18.65,20.36 17.79,20.75C16,21.57 13.88,19.87 11.89,19.87C9.9,19.87 7.76,21.64 6,20.75C5,20.26 4.31,18.96 4.44,17.88C4.62,16.39 6.41,15.59 7.47,14.5C8.88,13.09 9.88,10.44 11.89,10.44C13.89,10.44 14.95,13.05 16.3,14.5C17.41,15.72 19.26,16.75 19.33,18.38Z`,gn=`M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M19,3H14.82C14.4,1.84 13.3,1 12,1C10.7,1 9.6,1.84 9.18,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M12,3A1,1 0 0,1 13,4A1,1 0 0,1 12,5A1,1 0 0,1 11,4A1,1 0 0,1 12,3Z`,_n=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,er=`M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z`,tr=`M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z`,nr=`M13,9H11V7H13M13,17H11V11H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,rr=[`box`,`pack`,`piece`],ir=[`gram`,`kilogram`,`liter`,`milliliter`],ar=[`essential`,`important`,`optional`];function or(e){return e&&e.charAt(0).toUpperCase()+e.slice(1)}var sr=`M16,17H7V10.5C7,8 9,6 11.5,6C14,6 16,8 16,10.5M18,16V10.5C18,7.43 15.86,4.86 13,4.18V3.5A1.5,1.5 0 0,0 11.5,2A1.5,1.5 0 0,0 10,3.5V4.18C7.14,4.86 5,7.43 5,10.5V16L3,18V19H20V18M11.5,22A2,2 0 0,0 13.5,20H9.5A2,2 0 0,0 11.5,22Z`,cr=`M13,13H11V7H13M12,17.3A1.3,1.3 0 0,1 10.7,16A1.3,1.3 0 0,1 12,14.7A1.3,1.3 0 0,1 13.3,16A1.3,1.3 0 0,1 12,17.3M15.73,3H8.27L3,8.27V15.73L8.27,21H15.73L21,15.73V8.27L15.73,3Z`,lr=`M0.41,13.41L6,19L7.41,17.58L1.83,12M22.24,5.58L11.66,16.17L7.5,12L6.07,13.41L11.66,19L23.66,7M18,7L16.59,5.58L10.24,11.93L11.66,13.34L18,7Z`,ur=o`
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
    /* Right-hand end of the header: on desktop the navigation then the bell, on a phone the bell then the navigation button. */
    .header-end {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    /* The bell: a 44 px touch target; the badge sits on its corner and is not the only signal
       (the accessible name carries the count). */
    .bell {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      min-block-size: 44px;
      min-inline-size: 44px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      cursor: pointer;
    }
    .bell:hover {
      background: var(--hpu-hover);
    }
    .bell[aria-expanded='true'] {
      background: var(--hpu-selected);
    }
    .bell:focus-visible,
    .nc-btn:focus-visible,
    .nc-scope-btn:focus-visible,
    .critical-dismiss:focus-visible {
      outline: var(--hpu-focus-ring, 2px solid var(--hpu-primary-text));
      outline-offset: 2px;
    }
    .bell-badge {
      position: absolute;
      inset-block-start: 3px;
      inset-inline-end: 1px;
      box-sizing: border-box;
      min-inline-size: 20px;
      block-size: 20px;
      padding: 0 5px;
      border-radius: 10px;
      background: var(--hpu-danger-text);
      color: var(--hpu-surface);
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 20px;
      text-align: center;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    /* Notification centre (inside the library's modal: a dialog on desktop, a full-height sheet
       on phones; the modal keeps clear of the status bar and the home indicator). */
    .nc-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-block-end: 12px;
    }
    .nc-scope {
      display: inline-flex;
      max-inline-size: 100%;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      overflow: hidden;
    }
    .nc-scope-btn {
      min-block-size: 44px;
      padding: 0 12px;
      border: 0;
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      cursor: pointer;
    }
    .nc-scope-btn + .nc-scope-btn {
      border-inline-start: 1px solid var(--hpu-border);
    }
    .nc-scope-btn[aria-pressed='true'] {
      background: var(--hpu-selected);
      color: var(--hpu-primary-text);
      font-weight: 600;
    }
    .nc-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-block-size: 44px;
      padding: 0 12px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .nc-btn:hover:not([disabled]) {
      background: var(--hpu-hover);
    }
    .nc-btn[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .nc-action {
      border-color: var(--hpu-primary-text);
      color: var(--hpu-primary-text);
      font-weight: 600;
    }
    .nc-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .nc-item {
      --_tone-text: var(--hpu-info-text);
    }
    .nc-item[data-severity='warning'] {
      --_tone-text: var(--hpu-warning-text);
    }
    .nc-item[data-severity='critical'] {
      --_tone-text: var(--hpu-danger-text);
    }
    /* The meta line sits in the callout's meta slot, which sets its size and colour. */
    .nc-head {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px 8px;
    }
    .nc-severity {
      color: var(--_tone-text);
      font-weight: 700;
    }
    .nc-household {
      font-weight: 600;
      color: var(--hpu-text);
    }
    /* Dot between the parts of the meta line (decorative, not read out). */
    .nc-head > :is(.nc-origin, .nc-household, .nc-time)::before {
      content: '·' / '';
      margin-inline-end: 8px;
      font-weight: 400;
    }
    .nc-unread {
      margin-inline-start: auto;
    }
    .nc-line {
      margin: 4px 0 0;
      color: var(--hpu-text);
    }
    .nc-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .nc-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 32px 12px;
      text-align: center;
      color: var(--hpu-text-muted);
    }
    .nc-empty-icon {
      --hpu-icon-size: 40px;
    }
    .nc-empty-title {
      margin: 8px 0 0;
      color: var(--hpu-text);
      font-weight: 600;
    }
    .nc-empty-body {
      margin: 0;
    }
    /* Critical banner on the Dashboard (nothing produces one yet; emergency mode will). */
    .critical-banners {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-block-end: 16px;
    }
    .critical-banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid var(--hpu-danger-border);
      border-inline-start-width: 4px;
      border-radius: var(--hpu-radius-md);
      background: var(--hpu-danger-tint);
      overflow-wrap: anywhere;
    }
    .critical-icon {
      flex: 0 0 auto;
      color: var(--hpu-danger-text);
    }
    .critical-body {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    .critical-title {
      margin: 0;
      font-weight: 700;
    }
    .critical-banner .nc-severity {
      color: var(--hpu-danger-text);
      margin-inline-end: 6px;
    }
    .critical-dismiss {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 44px;
      min-inline-size: 44px;
      margin: -8px -8px 0 0;
      border: 0;
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      cursor: pointer;
    }
    /* Desktop navigation: links that look like tabs, the current one underlined. */
    .nav-tabs {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .nav-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-block-size: 44px;
      padding: 0 14px;
      border-radius: var(--hpu-radius-md);
      box-shadow: inset 0 -2px 0 transparent;
      color: var(--hpu-text-muted);
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
    }
    .nav-tab:hover {
      background: var(--hpu-hover);
      color: var(--hpu-text);
    }
    .nav-tab[aria-current='page'] {
      color: var(--hpu-primary-text);
      box-shadow: inset 0 -2px 0 var(--hpu-primary-text);
    }
    .nav-tab:focus-visible,
    .nav-btn:focus-visible,
    .nav-item:focus-visible,
    .callout-link:focus-visible {
      outline: var(--hpu-focus-ring, 2px solid var(--hpu-primary-text));
      outline-offset: 2px;
    }
    /* Phone navigation: one button with the current page and a dropdown of the pages. */
    .nav-menu-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .nav-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-block-size: 44px;
      min-inline-size: 44px;
      padding: 0 10px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
    }
    .nav-btn[aria-expanded='true'] {
      background: var(--hpu-selected);
    }
    .nav-menu {
      position: absolute;
      inset-block-start: calc(100% + 4px);
      inset-inline-end: 0;
      z-index: 20;
      display: flex;
      flex-direction: column;
      min-inline-size: 12rem;
      max-inline-size: calc(100vw - 16px);
      padding: 4px;
      border: 1px solid var(--hpu-border);
      border-radius: 12px;
      background: var(--hpu-surface-raised);
      box-shadow: var(--hpu-shadow-2);
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      min-block-size: 44px;
      padding: 0 12px;
      border-radius: 8px;
      color: var(--hpu-text);
      text-decoration: none;
    }
    .nav-item:hover,
    .nav-item:focus-visible {
      background: var(--hpu-hover);
    }
    .nav-item[aria-current='page'] {
      color: var(--hpu-primary-text);
      font-weight: 600;
      background: var(--hpu-selected);
    }
    .household-switcher {
      display: flex;
      margin-bottom: 12px;
    }
    /* Phone: the picker is a slim row under the header, never taller than a touch target needs. */
    .household-switcher:not(.compact) .household-select {
      min-block-size: 44px;
    }
    .modal-focus {
      display: block;
      height: 0;
      outline: none;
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
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    /* Desktop: next to search, filters and sort; Add item is the filled one, last. */
    .inventory-actions {
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-inline-start: auto;
    }
    .toolbar-row .filter-bar {
      flex: 1 1 18rem;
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
      .header-end {
        gap: 4px;
      }
      /* Phone: a slim row above the list, Add item filled plus the More menu. */
      .inventory-actions.phone {
        margin: 0 0 12px;
        flex-wrap: nowrap;
        justify-content: space-between;
      }
      .inventory-actions.phone hpu-button {
        --hpu-size-md-height: 44px;
        flex: 1 1 auto;
      }
      .inventory-actions.phone .more-btn {
        --hpu-size-md-height: 44px;
      }
      .more-item,
      .nav-item {
        min-block-size: 44px;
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
    /* Below 360px the page name leaves the button but stays its accessible name: only the
       icon and the arrow remain visible (hidden visually, not removed). */
    @media (max-width: 359px) {
      .nav-btn .nav-label {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .nav-btn {
        padding: 0 8px;
      }
    }
    /* Narrower than 360px the grid falls back to two per row: an odd card out spans the row. */
    @media (max-width: 359px) {
      .stats > hpu-stat-card:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }
    .more-item {
      min-block-size: 40px;
    }
    /* Dashboard */
    .view.dashboard {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .view.dashboard .stats {
      margin-bottom: 0;
    }
    .section-title {
      margin: 0 0 8px;
      font-size: 1rem;
      font-weight: 600;
    }
    .callouts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
      gap: 12px;
    }
    .callout {
      --_tone: var(--hpu-info);
      --_tone-text: var(--hpu-info-text);
      --_tone-tint: var(--hpu-info-tint);
      --_tone-border: var(--hpu-info-border);
      min-inline-size: 0;
    }
    .callout[data-tone='danger'] {
      --_tone: var(--hpu-danger);
      --_tone-text: var(--hpu-danger-text);
      --_tone-tint: var(--hpu-danger-tint);
      --_tone-border: var(--hpu-danger-border);
    }
    .callout[data-tone='warning'] {
      --_tone: var(--hpu-warning);
      --_tone-text: var(--hpu-warning-text);
      --_tone-tint: var(--hpu-warning-tint);
      --_tone-border: var(--hpu-warning-border);
    }
    .callout-link {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      inline-size: 100%;
      min-block-size: 44px;
      padding: 12px 14px;
      border: 1px solid var(--_tone-border);
      border-inline-start-width: 4px;
      border-radius: var(--hpu-radius-md);
      background: var(--_tone-tint);
      color: var(--hpu-text);
      font: inherit;
      text-align: start;
      cursor: pointer;
      overflow-wrap: anywhere;
    }
    .callout-link:hover {
      border-color: var(--_tone);
    }
    .callout-icon {
      flex: 0 0 auto;
      color: var(--_tone-text);
      margin-block-start: 1px;
    }
    .callout-chevron {
      flex: 0 0 auto;
      align-self: center;
      color: var(--hpu-text-muted);
    }
    .callout-body {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 2px;
      min-inline-size: 0;
    }
    .callout-title {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 2px 8px;
    }
    .callout-label {
      color: var(--_tone-text);
      font-weight: 700;
    }
    .callout-count {
      font-weight: 600;
    }
    .callout-days,
    .callout-names {
      color: var(--hpu-text-muted);
      font-size: 0.875rem;
    }
    .guide {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: var(--hpu-surface-raised);
    }
    .guide[data-guide='all_clear'] {
      border-color: var(--hpu-success-border);
      background: var(--hpu-success-tint);
    }
    .guide[data-guide='all_clear'] .guide-icon {
      color: var(--hpu-success-text);
    }
    .guide[data-guide='fresh'],
    .guide[data-guide='empty'] {
      border-color: var(--hpu-info-border);
      background: var(--hpu-info-tint);
    }
    .guide[data-guide='fresh'] .guide-icon,
    .guide[data-guide='empty'] .guide-icon {
      color: var(--hpu-info-text);
    }
    .guide-icon {
      flex: 0 0 auto;
    }
    .guide-body {
      min-inline-size: 0;
    }
    .guide-title {
      margin: 0 0 4px;
      font-weight: 600;
    }
    .guide-text {
      margin: 0;
      color: var(--hpu-text-muted);
      overflow-wrap: anywhere;
    }
    .guide-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-block-start: 12px;
    }
    .needs-people {
      margin: 0;
    }
`,dr={attribute:!0,type:String,converter:ae,reflect:!1,hasChanged:oe},fr=(e=dr,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function b(e){return(t,n)=>typeof n==`object`?fr(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function x(e){return b({...e,state:!0,attribute:!1})}var pr=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function S(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return pr(n,r,{get(){let n=e.call(this);return n===void 0&&((n=a(this))!==null||this.hasUpdated)&&t.call(this,n),n}})}return pr(n,r,{get(){return a(this)}})}}var C={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},mr=e=>(...t)=>({_$litDirective$:e,values:t}),hr=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},{I:gr}=sn,_r=e=>e,ei=e=>e.strings===void 0,ti=()=>document.createComment(``),ni=(e,t,n)=>{let r=e._$AA.parentNode,i=t===void 0?e._$AB:t._$AA;if(n===void 0)n=new gr(r.insertBefore(ti(),i),r.insertBefore(ti(),i),e,e.options);else{let t=n._$AB.nextSibling,a=n._$AM,o=a!==e;if(o){let t;n._$AQ?.(e),n._$AM=e,n._$AP!==void 0&&(t=e._$AU)!==a._$AU&&n._$AP(t)}if(t!==i||o){let e=n._$AA;for(;e!==t;){let t=_r(e).nextSibling;_r(r).insertBefore(e,i),e=t}}}return n},w=(e,t,n=e)=>(e._$AI(t,n),e),ri={},ii=(e,t=ri)=>e._$AH=t,ai=e=>e._$AH,oi=e=>{e._$AR(),e._$AA.remove()},si=mr(class extends hr{constructor(){super(...arguments),this.key=v}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(ii(e),this.key=t),n}}),T=[`primary`,`gray`,`success`,`warning`,`danger`,`info`],ci=[`xs`,`sm`,`md`,`lg`,`xl`],li={xs:[24,8,12,14],sm:[32,12,13,16],md:[40,16,14,20],lg:[48,20,16,24],xl:[56,24,18,28]},ui={danger:`var(--error-color, #db4437)`,warning:`var(--warning-color, #ffa600)`,success:`var(--success-color, #43a047)`,info:`var(--info-color, #039be5)`};function di(e,t){return`
  --hpu-${e}: ${t};
  --hpu-${e}-tint: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tint), var(--hpu-surface-raised));
  --hpu-${e}-border: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tint-border), var(--hpu-surface-raised));
  --hpu-${e}-text: color-mix(in srgb, var(--hpu-${e}) var(--_hpu-tone-text), var(--hpu-text));
  --hpu-${e}-solid: var(--hpu-${e});
  --hpu-${e}-on: var(--hpu-surface-raised);`}var fi=function(e=`:root, :host, .hpu-root`){let t=e.split(`,`).map(e=>`${e.trim()}[data-theme='dark']`).join(`, `),n=Object.entries(li).map(([e,[t,n,r,i]])=>`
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

  /* Status and gray tones */${[di(`primary`,`var(--hpu-accent)`),di(`gray`,`var(--hpu-text-muted)`),...Object.entries(ui).map(([e,t])=>di(e,t))].join(``)}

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
`}();function pi(){let e=typeof CSS<`u`&&CSS.supports(`color`,`oklch(from red l c h)`),t={"--_hpu-tint":`22%`,"--_hpu-tint-border":`50%`,"--hpu-tone-text-lightness":`0.8`};for(let n of T)t[`--hpu-${n}-tint`]=`color-mix(in srgb, var(--hpu-${n}) 22%, var(--hpu-surface-raised))`,t[`--hpu-${n}-border`]=`color-mix(in srgb, var(--hpu-${n}) 50%, var(--hpu-surface-raised))`,t[`--hpu-${n}-text`]=e?`oklch(from var(--hpu-${n}) max(l, 0.8) c h)`:`color-mix(in srgb, var(--hpu-${n}) 45%, var(--hpu-text))`;return t}function mi(e=document){let t=new CSSStyleSheet;return t.replaceSync(fi),e.adoptedStyleSheets=[...e.adoptedStyleSheets,t],t}var E=a(`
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
  ${ci.map(e=>`:host([size='${e}']) {
    --_h: var(--hpu-size-${e}-height);
    --_pad: var(--hpu-size-${e}-padding);
    --_font: var(--hpu-size-${e}-font);
    --_icon: var(--hpu-size-${e}-icon);
  }`).join(`
`)}
`),hi=o`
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
`;var gi=`0.10.0`,_i=e=>e.split(`.`)[0],ea=new Set;function ta(e,t,n=gi){let r=customElements.get(e);if(!r){Object.defineProperty(t,"libVersion",{value:n}),customElements.define(e,t);return}let i=r.libVersion??`unknown`;_i(i)!==_i(n)&&!ea.has(`${i}>${n}`)&&(ea.add(`${i}>${n}`),console.warn(`ha-panel-ui ${n} found version ${i} already registered (<${e}>). The older copy is used by both panels. Align the versions to avoid surprises.`))}var O=e=>t=>{ta(e,t)};function k(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var na=class extends y{constructor(...e){super(...e),this.tone=`gray`,this.size=`md`}static{this.styles=[E,D,o`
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
    `]}render(){return g`<slot name="icon"></slot><slot></slot>`}};k([b({reflect:!0})],na.prototype,`tone`,void 0),k([b({reflect:!0})],na.prototype,`size`,void 0),na=k([O(`hpu-badge`)],na);var A=e=>e??v,ra={"common.close":`Close`,"common.cancel":`Cancel`,"common.confirm":`Confirm`,"common.save":`Save`,"common.delete":`Delete`,"common.reset":`Reset`,"common.loading":`Loading`,"common.search":`Search`,"common.clear":`Clear`,"common.dismiss":`Dismiss`,"common.undo":`Undo`,"common.more":`More actions`,"common.required":`Required`,"table.empty":`Nothing to show`,"table.sort_ascending":`Sorted ascending`,"table.sort_descending":`Sorted descending`,"table.page_of":`{from}–{to} of {total}`,"table.previous":`Previous page`,"table.next":`Next page`,"table.sort_by":`Sort by`,"table.select_row":`Select row`,"table.select_all":`Select all rows`,"filter.title":`Filters`,"filter.apply":`Apply filters`,"filter.advanced":`More filters`,"filter.active_count":`{count} active`,"filter.no_results":`No results match your filters`,"page.menu":`Open menu`,"toast.region":`Notifications`,"select.no_results":`No results`,"select.search":`Start typing to search`,"select.loading":`Loading options`,"select.clear":`Clear selection`,"select.remove":`Remove {label}`,"connection.lost":`Connection to Home Assistant lost`,"connection.reconnecting":`Reconnecting to Home Assistant`},ia={"common.close":`Sluiten`,"common.cancel":`Annuleren`,"common.confirm":`Bevestigen`,"common.save":`Opslaan`,"common.delete":`Verwijderen`,"common.reset":`Herstellen`,"common.loading":`Laden`,"common.search":`Zoeken`,"common.clear":`Wissen`,"common.dismiss":`Negeren`,"common.undo":`Ongedaan maken`,"common.more":`Meer acties`,"common.required":`Verplicht`,"table.empty":`Niets om te tonen`,"table.sort_ascending":`Oplopend gesorteerd`,"table.sort_descending":`Aflopend gesorteerd`,"table.page_of":`{from}–{to} van {total}`,"table.previous":`Vorige pagina`,"table.next":`Volgende pagina`,"table.sort_by":`Sorteren op`,"table.select_row":`Rij selecteren`,"table.select_all":`Alle rijen selecteren`,"filter.title":`Filters`,"filter.apply":`Filters toepassen`,"filter.advanced":`Meer filters`,"filter.active_count":`{count} actief`,"filter.no_results":`Geen resultaten voor deze filters`,"page.menu":`Menu openen`,"toast.region":`Meldingen`,"select.no_results":`Geen resultaten`,"select.search":`Typ om te zoeken`,"select.loading":`Opties laden`,"select.clear":`Selectie wissen`,"select.remove":`{label} verwijderen`,"connection.lost":`Verbinding met Home Assistant verbroken`,"connection.reconnecting":`Opnieuw verbinden met Home Assistant`};function aa(e,t){return t?e.replace(/\{(\w+)\}/g,(e,n)=>n in t?String(t[n]):e):e}function oa(e,t){let n=t.fallback??`en`;return(r,i)=>{let a=t.language(),o=[a,a.split(`-`)[0]??a,n];for(let n of o){let a=t.overrides?.[n]?.[r]??e[n]?.[r];if(a!==void 0)return aa(a,i)}return r}}var sa=``,ca,la;function ua(e={}){e.language!==void 0&&(sa=e.language),ca=e,la=void 0}function j(e,t){return la??=function(e,t){return oa({en:ra,nl:ia,...t?.tables},{language:e,overrides:t?.overrides})}(()=>sa||document.documentElement.lang||navigator.language||`en`,ca),la(e,t)}var da=class extends y{constructor(...e){super(...e),this.tone=`primary`,this.size=`md`,this.label=``}static{this.styles=[E,D,o`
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
    `]}render(){return g`<svg viewBox="0 0 24 24" role="img" aria-label=${this.label||j(`common.loading`)}>
      <circle cx="12" cy="12" r="9"></circle>
    </svg>`}};k([b({reflect:!0})],da.prototype,`tone`,void 0),k([b({reflect:!0})],da.prototype,`size`,void 0),k([b()],da.prototype,`label`,void 0),da=k([O(`hpu-spinner`)],da);var M=class extends y{constructor(...e){super(...e),this.#e=this.attachInternals(),this.variant=`filled`,this.tone=`primary`,this.size=`md`,this.loading=!1,this.disabled=!1,this.type=`button`}static{this.shadowRootOptions={...y.shadowRootOptions,delegatesFocus:!0}}static{this.formAssociated=!0}#e;static{this.styles=[E,D,hi,o`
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
    `]}render(){let e=this.disabled||this.loading;return g`<button
      class="control"
      part="control"
      type="button"
      ?disabled=${this.disabled}
      aria-disabled=${e?`true`:v}
      aria-busy=${this.loading?`true`:v}
      aria-expanded=${A(this.expanded)}
      aria-haspopup=${A(this.haspopup)}
      @click=${this.#t}
    >
      <span class="content"><slot name="icon"></slot><slot></slot></span>
      ${this.loading?g`<hpu-spinner tone=${this.tone}></hpu-spinner>`:v}
    </button>`}#t(e){this.disabled||this.loading?(e.stopImmediatePropagation(),e.preventDefault()):(this.dispatchEvent(new CustomEvent(`hpu-click`,{bubbles:!0,composed:!0})),this.type===`submit`?this.#e.form?.requestSubmit():this.type===`reset`&&this.#e.form?.reset())}};k([b()],M.prototype,`expanded`,void 0),k([b()],M.prototype,`haspopup`,void 0),k([b({reflect:!0})],M.prototype,`variant`,void 0),k([b({reflect:!0})],M.prototype,`tone`,void 0),k([b({reflect:!0})],M.prototype,`size`,void 0),k([b({type:Boolean,reflect:!0})],M.prototype,`loading`,void 0),k([b({type:Boolean,reflect:!0})],M.prototype,`disabled`,void 0),k([b()],M.prototype,`type`,void 0),M=k([O(`hpu-button`)],M);var fa=`M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z`,pa=`M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,ma=`M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z`,ha=`M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z`,ga=`M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z`,_a=`M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z`,eo=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,to=`M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z`,no=`M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z`,ro=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`,io=`M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z`,ao=`M6,13H18V11H6M3,6V8H21V6M10,18H14V16H10V18Z`,oo=`M13,9H11V7H13M13,17H11V11H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,so=`M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z`,co=`M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z`,lo=`M19,13H5V11H19V13Z`,uo=`M9,3L5,7H8V14H10V7H13M16,17V10H14V17H11L15,21L19,17H16Z`,fo=`M22.11 21.46L2.39 1.73L1.11 3L3.22 5.11C3.08 5.38 3 5.68 3 6V18C3 19.11 3.9 20 5 20H18.11L20.84 22.73L22.11 21.46M10.11 12H5V8H6.11L10.11 12M11 18H5V14H11V18M13 18V14.89L16.11 18H13M13 9.8L7.2 4H19C20.11 4 21 4.89 21 6V17.8L19 15.8V14H17.2L15.2 12H19V8H13V9.8Z`,po=new Map,mo=class extends y{constructor(...e){super(...e),this.path=``,this.name=``,this.label=``,this.size=`md`,this.mirrorRtl=!1}static{this.styles=[D,o`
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
    `]}render(){let e=this.path||po.get(this.name)||``;return g`<svg
      viewBox="0 0 24 24"
      role=${this.label?`img`:v}
      aria-label=${this.label||v}
      aria-hidden=${this.label?v:`true`}
    >
      <path d=${e}></path>
    </svg>`}};k([b()],mo.prototype,`path`,void 0),k([b()],mo.prototype,`name`,void 0),k([b()],mo.prototype,`label`,void 0),k([b({reflect:!0})],mo.prototype,`size`,void 0),k([b({type:Boolean,attribute:`mirror-rtl`,reflect:!0})],mo.prototype,`mirrorRtl`,void 0),mo=k([O(`hpu-icon`)],mo);var ho=0,N=class extends y{constructor(...e){super(...e),this.internals=this.attachInternals(),this.uid=`hpu-toggle-${ho++}`,this.checked=!1,this.disabled=!1,this.required=!1,this.compact=!1,this.name=``,this.value=`on`,this.label=``,this.hint=``,this.error=``}static{this.formAssociated=!0}get input(){return this.renderRoot.querySelector(`input`)}extraInputProps(){return{}}render(){let e=`${this.uid}-hint`,t=`${this.uid}-error`,n=[this.hint?e:``,this.error?t:``].filter(Boolean).join(` `)||void 0,r=`${this.uid}-label`,i=`${this.uid}-text`;return g`
      ${this.label?g`<span class="field-label" id=${r}
              >${this.label}${this.required?g`<span class="required" aria-hidden="true">*</span>`:v}</span
            >`:v}
      <label class="row">
        <input
          type="checkbox"
          role=${A(this.role_)}
          .checked=${this.checked}
          .indeterminate=${this.extraInputProps().indeterminate??!1}
          ?disabled=${this.disabled}
          ?required=${this.required}
          aria-labelledby=${this.label?`${r} ${i}`:v}
          aria-invalid=${this.error?`true`:v}
          aria-describedby=${A(n)}
          @change=${this.onChange}
        />
        ${this.renderVisual()}
        <span class="text" id=${i}
          ><slot></slot>${this.required&&!this.label?g`<span class="required" aria-hidden="true">*</span>`:v}</span
        >
      </label>
      ${this.hint?g`<p class="hint" id=${e}>${this.hint}</p>`:v}
      ${this.error?g`<p class="error" id=${t} role="alert">
              <hpu-icon .path=${pa} size="xs"></hpu-icon>${this.error}
            </p>`:v}
    `}onChange(e){this.checked=e.target.checked,this.afterChange(),this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:{checked:this.checked},bubbles:!0,composed:!0}))}afterChange(){}updated(){this.internals.setFormValue(this.checked?this.value:null);let e=this.input??void 0;this.error?this.internals.setValidity({customError:!0},this.error,e):this.required&&!this.checked&&!this.disabled?this.internals.setValidity({valueMissing:!0},j(`common.required`),e):this.internals.setValidity({})}get validity(){return this.internals.validity}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.internals.checkValidity()}reportValidity(){return this.internals.reportValidity()}focus(e){this.input?.focus(e)}formDisabledCallback(e){this.disabled=e}formResetCallback(){this.checked=this.hasAttribute(`checked`)}};k([b({type:Boolean,reflect:!0})],N.prototype,`checked`,void 0),k([b({type:Boolean,reflect:!0})],N.prototype,`disabled`,void 0),k([b({type:Boolean,reflect:!0})],N.prototype,`required`,void 0),k([b({type:Boolean,reflect:!0})],N.prototype,`compact`,void 0),k([b()],N.prototype,`name`,void 0),k([b()],N.prototype,`value`,void 0),k([b()],N.prototype,`label`,void 0),k([b()],N.prototype,`hint`,void 0),k([b()],N.prototype,`error`,void 0);var go=o`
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
`,_o=class extends N{constructor(...e){super(...e),this.indeterminate=!1}static{this.styles=[go,o`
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
    `]}extraInputProps(){return{indeterminate:this.indeterminate}}afterChange(){this.indeterminate=!1}renderVisual(){return g`<span class="visual"
      ><hpu-icon .path=${this.indeterminate?lo:ga}></hpu-icon
    ></span>`}};k([b({type:Boolean,reflect:!0})],_o.prototype,`indeterminate`,void 0),_o=k([O(`hpu-checkbox`)],_o);var es=(e,t,n)=>{let r=new Map;for(let i=t;i<=n;i++)r.set(e[i],i);return r},ts=mr(class extends hr{constructor(e){if(super(e),e.type!==C.CHILD)throw Error(`repeat() can only be used in text expressions`)}dt(e,t,n){let r;n===void 0?n=t:t!==void 0&&(r=t);let i=[],a=[],o=0;for(let t of e)i[o]=r?r(t,o):o,a[o]=n(t,o),o++;return{values:a,keys:i}}render(e,t,n){return this.dt(e,t,n).values}update(e,[t,n,r]){let i=ai(e),{values:a,keys:o}=this.dt(t,n,r);if(!Array.isArray(i))return this.ut=o,a;let s=this.ut??=[],c=[],l,u,d=0,f=i.length-1,p=0,m=a.length-1;for(;d<=f&&p<=m;)if(i[d]===null)d++;else if(i[f]===null)f--;else if(s[d]===o[p])c[p]=w(i[d],a[p]),d++,p++;else if(s[f]===o[m])c[m]=w(i[f],a[m]),f--,m--;else if(s[d]===o[m])c[m]=w(i[d],a[m]),ni(e,c[m+1],i[d]),d++,m--;else if(s[f]===o[p])c[p]=w(i[f],a[p]),ni(e,i[d],i[f]),f--,p++;else if(l===void 0&&(l=es(o,p,m),u=es(s,d,f)),l.has(s[d])){if(l.has(s[f])){let t=u.get(o[p]),n=t===void 0?null:i[t];if(n===null){let t=ni(e,i[d]);w(t,a[p]),c[p]=t}else c[p]=w(n,a[p]),ni(e,i[d],n),i[t]=null;p++}else oi(i[f]),f--}else oi(i[d]),d++;for(;p<=m;){let t=ni(e,c[m+1]);w(t,a[p]),c[p++]=t}for(;d<=f;){let e=i[d++];e!==null&&oi(e)}return this.ut=o,ii(e,c),_}});function P(e){if(typeof e==`string`&&e)return e;if(e instanceof Error&&e.message)return e.message;if(e&&typeof e==`object`){let t=e.message;if(typeof t==`string`&&t)return t;let n=e.code;if(typeof n==`string`&&n)return n}return`Unknown error`}function ns(e,t,n,r,i=6){if(r<=0||n<=0)return{start:0,end:0,before:0,after:0};let a=Math.floor(Math.max(0,e)/n),o=Math.ceil(Math.max(0,t)/n),s=Math.min(r-1,Math.max(0,a-i)),c=Math.min(r,a+o+i);return{start:s,end:c,before:s*n,after:(r-c)*n}}var F=class extends y{constructor(...e){super(...e),this.path=``,this.name=``,this.label=``,this.variant=`text`,this.tone=`gray`,this.size=`md`,this.disabled=!1,this.mirrorRtl=!1}static{this.shadowRootOptions={...y.shadowRootOptions,delegatesFocus:!0}}static{this.styles=[E,D,hi,o`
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
    `]}firstUpdated(){this.label||console.warn("hpu-icon-button: `label` is required for icon-only controls")}render(){return g`<button
      class="control"
      part="control"
      type="button"
      aria-label=${this.label||v}
      title=${this.label||v}
      aria-expanded=${A(this.expanded)}
      aria-haspopup=${A(this.haspopup)}
      ?disabled=${this.disabled}
      @click=${this.#e}
    >
      <hpu-icon
        .path=${this.path}
        .name=${this.name}
        ?mirror-rtl=${this.mirrorRtl}
        size=${this.size}
      ></hpu-icon>
    </button>`}#e(e){if(this.disabled)return e.stopImmediatePropagation();this.dispatchEvent(new CustomEvent(`hpu-click`,{bubbles:!0,composed:!0}))}};k([b()],F.prototype,`expanded`,void 0),k([b()],F.prototype,`haspopup`,void 0),k([b()],F.prototype,`path`,void 0),k([b()],F.prototype,`name`,void 0),k([b()],F.prototype,`label`,void 0),k([b({reflect:!0})],F.prototype,`variant`,void 0),k([b({reflect:!0})],F.prototype,`tone`,void 0),k([b({reflect:!0})],F.prototype,`size`,void 0),k([b({type:Boolean,reflect:!0})],F.prototype,`disabled`,void 0),k([b({type:Boolean,attribute:`mirror-rtl`})],F.prototype,`mirrorRtl`,void 0),F=k([O(`hpu-icon-button`)],F);function rs(e,t,n={}){let r=n.gap??4,i=n.margin??8,a=()=>{let a=e.getBoundingClientRect(),o=document.documentElement.clientWidth,s=document.documentElement.clientHeight,c=getComputedStyle(e).direction===`rtl`;Object.assign(t.style,{position:`fixed`,inset:`auto`,margin:`0`,minInlineSize:n.matchWidth?`${a.width}px`:``,maxBlockSize:``});let l=t.getBoundingClientRect(),u=s-a.bottom-r-i,d=a.top-r-i,f=l.height>u&&d>u,p=Math.max(f?d:u,80);t.style.maxBlockSize=`${p}px`;let m=Math.min(l.height,p),ee=f?a.top-r-m:a.bottom+r,te=n.align===`end`===c?a.left:a.right-l.width;te=Math.min(Math.max(te,i),Math.max(i,o-l.width-i)),t.style.top=`${Math.round(ee)}px`,t.style.left=`${Math.round(te)}px`};a();let o=()=>a();window.addEventListener(`resize`,o),window.addEventListener(`scroll`,o,!0);let s=new ResizeObserver(o);return s.observe(e),()=>{s.disconnect(),window.removeEventListener(`resize`,o),window.removeEventListener(`scroll`,o,!0)}}var is=0,as=class extends y{constructor(...e){super(...e),this.items=[],this.label=``,this.align=`end`,this.open=!1,this.#e=`hpu-menu-${is++}`,this.#r=e=>{e.composedPath().includes(this)||this.#u(!1)}}#e;#t;static{this.styles=o`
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
  `}render(){let e=this.label||j(`common.more`);return g`
      <span class="trigger" @click=${this.#s} @keydown=${this.#c}>
        <slot name="trigger" @slotchange=${()=>this.requestUpdate()}>
          <hpu-icon-button .path=${io} .label=${e}></hpu-icon-button>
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
        ${this.items.map(e=>g`${e.divider?g`<hr role="separator" />`:v}<button
                class="item ${e.tone===`danger`?`danger`:``}"
                role="menuitem"
                type="button"
                tabindex="-1"
                ?disabled=${e.disabled}
                @click=${()=>this.#d(e)}
              >
                ${e.icon?g`<hpu-icon .path=${e.icon} size="sm"></hpu-icon>`:v}${e.label}
              </button>`)}
      </div>
    `}get#n(){return this.renderRoot.querySelector(`slot[name="trigger"]`)?.assignedElements({flatten:!0})[0]??this.renderRoot.querySelector(`hpu-icon-button`)}#r;updated(e){let t=this.#n;if(t){let e=this.open?`true`:`false`;if(`expanded`in t){let n=t;n.expanded=e,n.haspopup=`menu`}else t.setAttribute(`aria-haspopup`,`menu`),t.setAttribute(`aria-expanded`,e)}if(e.has(`open`)){if(this.open&&t){this.popup.showPopover(),document.addEventListener(`pointerdown`,this.#r,!0);let e=t.updateComplete;Promise.resolve(e).then(()=>{this.open&&(this.#t?.(),this.#t=rs(t,this.popup,{align:this.align}))})}else!this.open&&this.popup.matches(`:popover-open`)&&this.#i()}}#i(){this.#t?.(),this.#t=void 0,document.removeEventListener(`pointerdown`,this.#r,!0);try{this.popup?.hidePopover()}catch{}}disconnectedCallback(){super.disconnectedCallback(),this.#i()}get#a(){return[...this.renderRoot.querySelectorAll(`.item:not(:disabled)`)]}async#o(e){this.open||(this.open=!0,await this.updateComplete);let t=this.#a;(e===`first`?t[0]:t[t.length-1])?.focus()}#s(e){e.composedPath().includes(this.#n)&&(this.open?this.#u(!0):this.#o(`first`))}#c(e){e.key===`ArrowDown`||e.key===`ArrowUp`?(e.preventDefault(),this.#o(e.key===`ArrowDown`?`first`:`last`)):e.key===`Escape`&&this.open&&(e.preventDefault(),e.stopPropagation(),this.#u(!0))}#l(e){let t=this.#a,n=t.indexOf(this.shadowRoot?.activeElement??null);switch(e.key){case`ArrowDown`:e.preventDefault(),t[(n+1)%t.length]?.focus();break;case`ArrowUp`:e.preventDefault(),t[(n-1+t.length)%t.length]?.focus();break;case`Home`:e.preventDefault(),t[0]?.focus();break;case`End`:e.preventDefault(),t[t.length-1]?.focus();break;case`Escape`:e.preventDefault(),e.stopPropagation(),this.#u(!0);break;case`Tab`:this.#u(!1)}}#u(e){this.open&&(this.open=!1,e&&this.#n?.focus())}#d(e){e.disabled||(this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{id:e.id},bubbles:!0,composed:!0})),this.#u(!0))}};k([b({attribute:!1})],as.prototype,`items`,void 0),k([b()],as.prototype,`label`,void 0),k([b({reflect:!0})],as.prototype,`align`,void 0),k([b({type:Boolean,reflect:!0})],as.prototype,`open`,void 0),k([S(`.popup`)],as.prototype,`popup`,void 0),as=k([O(`hpu-menu`)],as);var os=mr(class extends hr{constructor(e){if(super(e),e.type!==C.PROPERTY&&e.type!==C.ATTRIBUTE&&e.type!==C.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ei(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===_||t===v)return t;let n=e.element,r=e.name;if(e.type===C.PROPERTY){if(t===n[r])return _}else if(e.type===C.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return _}else if(e.type===C.ATTRIBUTE&&n.getAttribute(r)===t+``)return _;return ii(e),t}}),ss=0,I=class extends y{constructor(...e){super(...e),this.internals=this.attachInternals(),this.uid=`hpu-field-${ss++}`,this.label=``,this.hint=``,this.error=``,this.name=``,this.value=``,this.placeholder=``,this.hideLabel=!1,this.required=!1,this.disabled=!1,this.readonly=!1,this.size=`md`}static{this.formAssociated=!0}static{this.styles=[D,o`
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
    `]}get control(){return this.renderRoot.querySelector(`.control`)}render(){let e=`${this.uid}-hint`,t=`${this.uid}-error`,n=[this.hint?e:``,this.error?t:``].filter(Boolean).join(` `)||void 0;return g`
      ${this.label?g`<label class=${this.hideLabel?`label vh`:`label`} for=${this.uid}
              >${this.label}${this.required?g`<span class="required" aria-hidden="true">*</span>`:v}</label
            >`:v}
      ${this.renderControl({id:this.uid,describedBy:n})}
      ${this.hint?g`<p class="hint" id=${e}>${this.hint}</p>`:v}
      ${this.error?g`<p class="error" id=${t} role="alert">
              <hpu-icon .path=${pa} size="xs"></hpu-icon>${this.error}
            </p>`:v}
    `}onInput(e){this.value=e.target.value,this.dispatchEvent(new CustomEvent(`hpu-input`,{detail:{value:this.value},bubbles:!0,composed:!0}))}onChange(e){this.value=e.target.value,this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:{value:this.value},bubbles:!0,composed:!0}))}get validity(){return this.internals.validity}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.internals.checkValidity()}reportValidity(){return this.internals.reportValidity()}focus(e){this.control?.focus(e)}updated(e){this.internals.setFormValue(this.value);let t=this.control??void 0;this.error?this.internals.setValidity({customError:!0},this.error,t):this.required&&!this.value&&!this.disabled?this.internals.setValidity({valueMissing:!0},j(`common.required`),t):this.internals.setValidity({})}formDisabledCallback(e){this.disabled=e}formResetCallback(){this.value=this.getAttribute(`value`)??``}};k([b()],I.prototype,`label`,void 0),k([b()],I.prototype,`hint`,void 0),k([b()],I.prototype,`error`,void 0),k([b()],I.prototype,`name`,void 0),k([b()],I.prototype,`value`,void 0),k([b()],I.prototype,`placeholder`,void 0),k([b({type:Boolean,attribute:`hide-label`})],I.prototype,`hideLabel`,void 0),k([b({type:Boolean,reflect:!0})],I.prototype,`required`,void 0),k([b({type:Boolean,reflect:!0})],I.prototype,`disabled`,void 0),k([b({type:Boolean,reflect:!0})],I.prototype,`readonly`,void 0),k([b({reflect:!0})],I.prototype,`size`,void 0);var L=class extends I{constructor(...e){super(...e),this.options=[],this.values=[],this.multiple=!1,this.searchable=!1,this.searchMode=`list`,this.clearable=!1,this.native=!1,this.allowCustom=!1,this.open=!1,this.search=``,this.active=-1,this.loading=!1,this.#e=new Map,this.#n=0,this.#i=``,this.#v=e=>{e.composedPath().includes(this)||this.#_()},this.#O=!1}#e;#t;#n;#r;#i;#a;static{this.styles=[...I.styles,o`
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
    `]}get control(){return this.renderRoot.querySelector(`.inner, .native`)}get#o(){return this.searchable||!!this.loadOptions}get#s(){return this.#o&&this.searchMode===`list`&&!this.allowCustom}get#c(){return this.#o&&!this.#s}get#l(){return this.loadOptions?this.loaded??[]:this.options}get#u(){let e=this.search.trim().toLowerCase();return this.loadOptions||!this.#o||!e?this.#l:this.#l.filter(t=>t.label.toLowerCase().includes(e))}get#d(){return this.multiple?this.values:this.value?[this.value]:[]}#f(e){return this.#e.get(e)??(this.allowCustom?e:``)}willUpdate(e){if(e.has(`options`)||e.has(`loaded`))for(let e of this.#l)this.#e.set(e.value,e.label)}renderControl({id:e,describedBy:t}){return this.native?this.#p(e,t):this.#m(e,t)}#p(e,t){return g`<span class="native-wrap"
      ><select
        class="native"
        id=${e}
        name=${this.name||v}
        ?required=${this.required}
        ?disabled=${this.disabled}
        aria-invalid=${this.error?`true`:`false`}
        aria-describedby=${A(t)}
        @input=${this.onInput}
        @change=${this.onChange}
      >
        ${this.placeholder?g`<option value="" ?selected=${!this.value}>${this.placeholder}</option>`:v}
        ${this.options.map(e=>g`<option
              value=${e.value}
              ?disabled=${e.disabled}
              ?selected=${e.value===this.value}
            >
              ${e.label}
            </option>`)}</select
      ><hpu-icon class="native-chevron" .path=${eo} aria-hidden="true"></hpu-icon
    ></span>`}#m(e,t){let n=this.#d,r=`${this.uid}-list`,i=this.#u,a=this.open&&this.active>=0?`${this.uid}-opt-${this.active}`:void 0,o=this.#s,s=this.clearable&&!this.disabled&&!this.readonly&&n.length>0,c=!this.multiple,l=this.open&&this.#c,u=l?this.search:c&&n[0]?this.#f(n[0]):``,d=c&&l&&n[0]?this.#f(n[0]):n.length?``:this.placeholder;return g`
      <div
        class="box ${this.error?`invalid`:``} ${this.open?`open`:``}"
        part="control"
        @pointerdown=${this.#b}
        @click=${this.#x}
      >
        <div class="content">
          ${this.multiple?this.values.map(e=>g`<span class="tag"
                      >${this.#f(e)}<hpu-icon-button
                        .path=${ro}
                        .label=${j(`select.remove`,{label:this.#f(e)})}
                        size="xs"
                        ?disabled=${this.disabled}
                        @hpu-click=${()=>this.#F(e)}
                      ></hpu-icon-button
                    ></span>`):v}
          <input
            class="inner"
            id=${e}
            role="combobox"
            autocomplete="off"
            aria-haspopup="listbox"
            aria-expanded=${this.open?`true`:`false`}
            aria-controls=${r}
            aria-autocomplete=${this.#c?`list`:`none`}
            aria-activedescendant=${A(o?void 0:a)}
            aria-invalid=${this.error?`true`:`false`}
            aria-required=${this.required?`true`:v}
            aria-describedby=${A(t)}
            .value=${u}
            placeholder=${d||v}
            ?readonly=${!this.#c||this.readonly}
            ?disabled=${this.disabled}
            @keydown=${this.#w}
            @input=${this.#E}
            @blur=${this.#A}
          />
        </div>
        <div class="end">
          ${s?g`<hpu-icon-button
                  .path=${ro}
                  .label=${j(`select.clear`)}
                  size="xs"
                  @hpu-click=${this.#I}
                ></hpu-icon-button>`:v}
          <hpu-icon class="chevron" .path=${eo} aria-hidden="true"></hpu-icon>
        </div>
      </div>
      <div
        class="popup"
        popover="manual"
        @pointerdown=${e=>{e.target!==this.searchBox&&e.preventDefault(),this.#k()}}
        @mousedown=${e=>{e.target!==this.searchBox&&e.preventDefault()}}
      >
        ${o&&this.open?g`<input
                class="search"
                type="text"
                role="combobox"
                autocomplete="off"
                aria-expanded="true"
                aria-controls=${r}
                aria-autocomplete="list"
                aria-activedescendant=${A(a)}
                aria-label=${j(`select.search`)}
                placeholder=${j(`select.search`)}
                .value=${os(this.search)}
                @keydown=${this.#w}
                @input=${this.#E}
                @blur=${this.#j}
              />`:v}
        <ul
          role="listbox"
          id=${r}
          aria-multiselectable=${this.multiple?`true`:v}
          aria-label=${this.label||v}
        >
          ${this.#h(i)}
        </ul>
        ${this.loading?g`<div class="empty" role="status">
                <hpu-spinner size="sm"></hpu-spinner>${j(`select.loading`)}
              </div>`:i.length?v:g`<div class="empty" role="status">${j(`select.no_results`)}</div>`}
      </div>
    `}#h(e){let t=new Set(this.#d),n=(e,n)=>g`<li
        class="option ${n===this.active?`active`:``}"
        role="option"
        id="${this.uid}-opt-${n}"
        aria-selected=${t.has(e.value)?`true`:`false`}
        aria-disabled=${e.disabled?`true`:v}
        @click=${()=>this.#N(e)}
        @pointermove=${()=>!e.disabled&&(this.active=n)}
      >
        <span>${e.label}</span>
        ${t.has(e.value)?g`<hpu-icon .path=${ga} size="sm"></hpu-icon>`:v}
      </li>`,r=[],i=0;for(;i<e.length;){let t=e[i].group;if(!t){r.push(n(e[i],i)),i++;continue}let a=i,o=[];for(;i<e.length&&e[i].group===t;)o.push(n(e[i],i)),i++;let s=`${this.uid}-group-${a}`;r.push(g`<li role="presentation">
          <div class="group-label" id=${s}>${t}</div>
          <ul role="group" aria-labelledby=${s}>
            ${o}
          </ul>
        </li>`)}return r}#g(){if(this.disabled||this.readonly||this.native||this.open)return;this.search=``,this.open=!0;let e=this.#u.findIndex(e=>this.#d.includes(e.value));this.active=e>=0?e:this.#S(-1,1),this.loadOptions&&this.#M(``)}#_(){this.open&&(this.open=!1,this.active=-1,this.search=``,clearTimeout(this.#r),this.#n++,this.loading=!1)}#v;updated(e){if(super.updated(e),this.multiple&&!this.native){if(this.name){let e=new FormData;for(let t of this.values)e.append(this.name,t);this.internals.setFormValue(e)}let e=this.control??void 0;this.error?this.internals.setValidity({customError:!0},this.error,e):this.required&&!this.values.length&&!this.disabled?this.internals.setValidity({valueMissing:!0},j(`common.required`),e):this.internals.setValidity({})}e.has(`open`)&&this.open&&this.active<0&&(this.active=this.#S(-1,1));let t=this.popup;if(t){if(this.open){t.matches(`:popover-open`)||(t.showPopover(),document.addEventListener(`pointerdown`,this.#v,!0)),e.has(`open`)&&this.#s&&this.searchBox?.focus(),this.#t?.();let n=this.renderRoot.querySelector(`.box`);this.#t=rs(n,t,{matchWidth:!0}),this.renderRoot.querySelector(`#${this.uid}-opt-${this.active}`)?.scrollIntoView({block:`nearest`})}else t.matches(`:popover-open`)&&this.#y()}}#y(){this.#t?.(),this.#t=void 0,document.removeEventListener(`pointerdown`,this.#v,!0);try{this.popup?.hidePopover()}catch{}}disconnectedCallback(){super.disconnectedCallback(),this.#y(),clearTimeout(this.#r),clearTimeout(this.#a)}#b(e){let t=e.target;t===this.control||t.closest(`hpu-icon-button`)||e.preventDefault()}#x(e){if(this.disabled||e.target.closest(`hpu-icon-button`))return;let t=this.control;this.open&&this.#s?(this.#_(),t?.focus()):(t?.focus(),this.open&&!this.#c||this.open&&e.target.closest(`.chevron`)?this.#_():this.#g())}#S(e,t){let n=this.#u;for(let r=e+t;r>=0&&r<n.length;r+=t)if(!n[r].disabled)return r;return e>=0&&e<n.length&&!n[e].disabled?e:-1}#C(e){this.active=this.#S(this.active,e)}#w(e){if(this.disabled||this.readonly)return;let t=this.open;switch(e.key){case`ArrowDown`:case`ArrowUp`:e.preventDefault(),t?this.#C(e.key===`ArrowDown`?1:-1):this.#g();break;case`Home`:case`End`:if(t&&!this.#o){e.preventDefault();let t=this.#u.length;this.active=e.key===`Home`?this.#S(-1,1):this.#S(t,-1)}break;case`Enter`:if(t){e.preventDefault();let t=this.#u[this.active];t?this.#N(t):this.allowCustom&&this.search.trim()?this.#P():this.#_()}else this.#c||(e.preventDefault(),this.#g());break;case` `:if(!this.#c&&e.target!==this.searchBox){e.preventDefault();let n=this.#u[this.active];t&&n?this.#N(n):t?this.#_():this.#g()}break;case`Escape`:t&&(e.preventDefault(),e.stopPropagation(),this.#_(),this.#s&&this.control?.focus());break;case`Tab`:t&&this.#_();break;case`Backspace`:this.multiple&&e.target===this.control&&!this.search&&this.values.length&&this.#F(this.values[this.values.length-1]);break;default:this.#s&&e.target===this.control&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey?(e.preventDefault(),this.#g(),this.#D(e.key)):this.#o||e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.#T(e.key)}}#T(e){clearTimeout(this.#a),this.#i+=e.toLowerCase(),this.#a=setTimeout(()=>this.#i=``,500),this.open||this.#g();let t=this.#u,n=e=>t.findIndex((t,n)=>n>=e&&!t.disabled&&t.label.toLowerCase().startsWith(this.#i)),r=n(this.#i.length>1?Math.max(this.active,0):this.active+1);this.active=r>=0?r:n(0)>=0?n(0):this.active}#E(e){if(!this.#o)return;let t=e.target.value;this.open||this.#g(),this.#D(t)}#D(e){this.search=e,this.active=this.#S(-1,1),this.dispatchEvent(new CustomEvent(`hpu-search`,{detail:{search:this.search},bubbles:!0,composed:!0})),this.loadOptions&&(clearTimeout(this.#r),this.#r=setTimeout(()=>void this.#M(this.search),250))}#O;#k(){this.#O=!0;let e=()=>{document.removeEventListener(`pointerup`,e,!0),document.removeEventListener(`pointercancel`,e,!0),setTimeout(()=>{this.#O=!1,this.open&&(this.#s?this.searchBox:this.control)?.focus()},0)};document.addEventListener(`pointerup`,e,!0),document.addEventListener(`pointercancel`,e,!0)}#A(e){this.#O||this.#s&&e.relatedTarget===this.searchBox||(this.allowCustom&&this.open&&this.search.trim()?this.#P():this.#_())}#j(e){e.relatedTarget===this.control||this.#O||this.#_()}async#M(e){let t=++this.#n;this.loading=!0;try{let n=await this.loadOptions(e);t===this.#n&&(this.loaded=n)}catch{t===this.#n&&(this.loaded=[])}finally{t===this.#n&&(this.loading=!1,this.open&&(this.active=this.#S(-1,1)))}}#N(e){e.disabled||(this.#e.set(e.value,e.label),this.multiple?(this.values=this.values.includes(e.value)?this.values.filter(t=>t!==e.value):[...this.values,e.value],this.search=``,this.#L(),(this.#s?this.searchBox:this.control)?.focus()):(this.value=e.value,this.#_(),this.#s&&this.control?.focus(),this.#L()))}#P(){let e=this.search.trim();this.multiple?this.values.includes(e)||(this.values=[...this.values,e]):this.value=e,this.search=``,this.#_(),this.#L()}#F(e){this.values=this.values.filter(t=>t!==e),this.#L(),this.control?.focus()}#I(){this.multiple?this.values=[]:this.value=``,this.#L(),this.control?.focus()}#L(){let e=this.multiple?{values:this.values}:{value:this.value};this.dispatchEvent(new CustomEvent(`hpu-change`,{detail:e,bubbles:!0,composed:!0}))}formResetCallback(){super.formResetCallback(),this.values=[]}};k([b({attribute:!1})],L.prototype,`options`,void 0),k([b({attribute:!1})],L.prototype,`values`,void 0),k([b({type:Boolean,reflect:!0})],L.prototype,`multiple`,void 0),k([b({type:Boolean,reflect:!0})],L.prototype,`searchable`,void 0),k([b({attribute:`search-mode`,reflect:!0})],L.prototype,`searchMode`,void 0),k([b({type:Boolean,reflect:!0})],L.prototype,`clearable`,void 0),k([b({type:Boolean,reflect:!0})],L.prototype,`native`,void 0),k([b({type:Boolean,attribute:`allow-custom`})],L.prototype,`allowCustom`,void 0),k([b({attribute:!1})],L.prototype,`loadOptions`,void 0),k([b({type:Boolean,reflect:!0})],L.prototype,`open`,void 0),k([x()],L.prototype,`search`,void 0),k([x()],L.prototype,`active`,void 0),k([x()],L.prototype,`loading`,void 0),k([x()],L.prototype,`loaded`,void 0),k([S(`.popup`)],L.prototype,`popup`,void 0),k([S(`.search`)],L.prototype,`searchBox`,void 0),L=k([O(`hpu-select`)],L);var cs=class extends y{constructor(...e){super(...e),this.shape=`text`,this.width=``,this.height=``,this.lines=1}static{this.styles=o`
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
  `}render(){let e=this.shape===`text`?Math.max(1,this.lines):1,t=this.height||(this.shape===`text`?`1em`:this.shape===`circle`?`40px`:`80px`),n=this.width||(this.shape===`circle`?`40px`:`100%`);return g`<div aria-hidden="true">
      ${Array.from({length:e},(r,i)=>{let a=this.shape===`text`&&e>1&&i===e-1?`60%`:n;return g`<div class="bone" style="block-size:${t};inline-size:${a}"></div>`})}
    </div>`}};k([b({reflect:!0})],cs.prototype,`shape`,void 0),k([b()],cs.prototype,`width`,void 0),k([b()],cs.prototype,`height`,void 0),k([b({type:Number})],cs.prototype,`lines`,void 0),cs=k([O(`hpu-skeleton`)],cs);var ls=class extends y{constructor(...e){super(...e),this.icon=``,this.heading=``,this.description=``}static{this.styles=o`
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
  `}render(){return g`
      ${this.icon?g`<hpu-icon .path=${this.icon}></hpu-icon>`:v}
      <p class="heading">${this.heading}</p>
      ${this.description?g`<p class="description">${this.description}</p>`:v}
      <div class="actions"><slot name="actions"></slot></div>
    `}};k([b()],ls.prototype,`icon`,void 0),k([b()],ls.prototype,`heading`,void 0),k([b()],ls.prototype,`description`,void 0),ls=k([O(`hpu-empty-state`)],ls);var us=[`alert`,`status`,`none`],ds=[2,3,4],fs=e=>e.target.assignedNodes().some(e=>e.nodeType===Node.ELEMENT_NODE||!!e.textContent?.trim()),ps={primary:oo,gray:oo,info:oo,success:_a,warning:fa,danger:pa},R=class extends y{constructor(...e){super(...e),this.tone=`info`,this.hasActions=!1,this.size=`md`,this.heading=``,this.icon=``,this.iconTone=``,this.noIcon=!1,this.dismissible=!1,this.muted=!1,this.live=``,this.dismissMode=`auto`,this.dismissLabel=``,this.accent=!1,this.hasMeta=!1}static{this.styles=[E,D,o`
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
      .heading,
      slot[name='heading']::slotted(*) {
        margin: 0 0 var(--hpu-space-1);
        color: var(--_text);
        font: inherit;
        font-weight: var(--hpu-weight-bold);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0 var(--hpu-space-2);
        margin-block-end: var(--hpu-space-1);
        /* Not muted on the tint: text-muted on a tone tint misses AA in some themes. */
        color: var(--hpu-text);
        font-size: var(--hpu-text-sm);
      }
      .meta:not(.filled) {
        display: none;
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
      /* Calm state: neutral raised surface, the tone stays in the icon and a thin edge. */
      :host([muted]) .callout {
        background: var(--hpu-surface-raised);
        border-color: var(--hpu-border);
        border-inline-start: 3px solid var(--_border);
        /* The wider edge must not push the content: keep it where the default state has it. */
        padding-inline-start: calc(var(--hpu-space-4) - 2px);
      }
      /* On the raised surface muted text is contrast-tested in every theme. */
      :host([muted]) .meta {
        color: var(--hpu-text-muted);
      }
      /* Declared after muted: the accent replaces the muted edge when both are set. */
      :host([accent]) .callout {
        border-inline-start: 4px solid var(--_c);
        padding-inline-start: calc(var(--hpu-space-4) - 3px);
      }
      /*
       * Forced colors flatten backgrounds and tone colors, so the states differ by shape: the
       * default keeps its box border, the muted one keeps only its inline-start edge.
       */
      @media (forced-colors: active) {
        :host([muted]) .callout {
          border-block-width: 0;
          border-inline-end-width: 0;
        }
      }
    `]}render(){let e=this.tone===`danger`||this.tone===`warning`,t=us.includes(this.live)?this.live:``,n=t===`none`?v:t||(e?`alert`:`status`),r=ds.includes(this.headingLevel)?this.headingLevel:0,i=r?`heading`:v,a=r||v,o=T.includes(this.iconTone)?this.iconTone:``;return g`<div class="callout" role=${n}>
      ${this.noIcon?v:g`<span
              class="icon"
              style=${o?`--_icon-c:var(--hpu-${o}-text)`:``}
            >
              <slot name="icon"
                ><hpu-icon
                  .path=${this.icon||ps[this.tone]}
                  size=${this.size}
                ></hpu-icon
              ></slot>
            </span>`}
      <div class="body">
        <div class="meta ${this.hasMeta?`filled`:``}">
          <slot name="meta" @slotchange=${e=>this.hasMeta=fs(e)}></slot>
        </div>
        <slot name="heading"
          >${this.heading?g`<p class="heading" role=${i} aria-level=${a}>${this.heading}</p>`:v}</slot
        >
        <slot></slot>
        <div class="actions ${this.hasActions?`filled`:``}">
          <slot
            name="actions"
            @slotchange=${e=>this.hasActions=fs(e)}
          ></slot>
        </div>
      </div>
      ${this.dismissible?g`<hpu-icon-button
              .path=${ro}
              .label=${this.dismissLabel||j(`common.dismiss`)}
              size="sm"
              @hpu-click=${this.#e}
            ></hpu-icon-button>`:v}
    </div>`}#e(){let e=new CustomEvent(`hpu-dismiss`,{bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(e)&&this.dismissMode!==`event`&&(this.hidden=!0)}};k([b({reflect:!0})],R.prototype,`tone`,void 0),k([x()],R.prototype,`hasActions`,void 0),k([b({reflect:!0})],R.prototype,`size`,void 0),k([b()],R.prototype,`heading`,void 0),k([b()],R.prototype,`icon`,void 0),k([b({attribute:`icon-tone`})],R.prototype,`iconTone`,void 0),k([b({type:Boolean,attribute:`no-icon`,reflect:!0})],R.prototype,`noIcon`,void 0),k([b({type:Boolean})],R.prototype,`dismissible`,void 0),k([b({type:Boolean,reflect:!0})],R.prototype,`muted`,void 0),k([b()],R.prototype,`live`,void 0),k([b({type:Number,attribute:`heading-level`})],R.prototype,`headingLevel`,void 0),k([b({attribute:`dismiss-mode`})],R.prototype,`dismissMode`,void 0),k([b({attribute:`dismiss-label`})],R.prototype,`dismissLabel`,void 0),k([b({type:Boolean,reflect:!0})],R.prototype,`accent`,void 0),k([x()],R.prototype,`hasMeta`,void 0),R=k([O(`hpu-callout`)],R);var ms=(e,t)=>e[t],hs=new Intl.Collator(void 0,{numeric:!0,sensitivity:`base`}),gs=(e,t)=>e==null||e===``?t==null||t===``?0:1:t==null||t===``?-1:typeof e==`number`&&typeof t==`number`?e-t:hs.compare(String(e),String(t)),z=class extends y{constructor(...e){super(...e),this.columns=[],this.rows=[],this.footer=[],this.label=``,this.rowKey=`id`,this.manualSort=!1,this.selectable=!1,this.selected=[],this.loading=!1,this.rowsClickable=!1,this.emptyHeading=``,this.emptyDescription=``,this.emptyCell=``,this.query={},this.pageSize=50,this.virtual=!1,this.rowHeight=48,this.maxHeight=`32rem`,this.loaded=[],this.total=0,this.page=0,this.busy=!1,this.failure=``,this.scrollPos=0,this.viewport=0,this.narrow=!1,this.#e=0}#e;#t;#n;static{this.styles=o`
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
  `}get#r(){return this.dataSource?this.loaded:this.rows}get#i(){let e=this.sort;if(!e||this.manualSort||this.dataSource)return this.#r;let t=e.direction===`asc`?1:-1,n=t=>ms(t,e.field);return[...this.#r].sort((e,r)=>{let i=n(e),a=n(r),o=i==null||i===``,s=a==null||a===``;return o||s?o===s?0:o?1:-1:t*gs(i,a)})}#a(e){this.sort=e,this.dispatchEvent(new CustomEvent(`hpu-sort`,{detail:{sort:e},bubbles:!0,composed:!0}))}#o(e){let t=this.sort?.field===e?this.sort.direction:void 0;this.#a(t===void 0?{field:e,direction:`asc`}:t===`asc`?{field:e,direction:`desc`}:void 0)}#s(e){this.selected=e,this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{selected:e},bubbles:!0,composed:!0}))}#c(e,t){let n=new Set(this.selected);t?n.add(e):n.delete(e),this.#s([...n])}#l(e){this.#s(e?this.#r.map(e=>String(ms(e,this.rowKey))):[])}#u(e){if(e.sortable)return this.sort?.field===e.key?this.sort.direction===`asc`?`ascending`:`descending`:`none`}#d(){if(!this.sort)return``;let e=this.columns.find(e=>e.key===this.sort.field),t=j(this.sort.direction===`asc`?`table.sort_ascending`:`table.sort_descending`);return`${e?.label??this.sort.field}: ${t}`}#f(){let e=this.columns.filter(e=>e.sortable);if(!e.length)return v;let t=e.map(e=>({value:e.key,label:e.label}));return g`<div class="sortbar">
      <hpu-select
        size="sm"
        label=${j(`table.sort_by`)}
        .options=${t}
        .value=${this.sort?.field??``}
        @hpu-change=${e=>{e.stopPropagation();let t=e.detail.value;this.#a(t?{field:t,direction:this.sort?.direction??`asc`}:void 0)}}
      ></hpu-select>
      <hpu-icon-button
        label=${this.sort?.direction===`desc`?j(`table.sort_descending`):j(`table.sort_ascending`)}
        .icon=${this.sort?.direction===`desc`?ma:ha}
        ?disabled=${!this.sort}
        @click=${()=>this.sort&&this.#a({field:this.sort.field,direction:this.sort.direction===`asc`?`desc`:`asc`})}
      ></hpu-icon-button>
    </div>`}#p(){let e=this.#r.length>0&&this.selected.length===this.#r.length,t=this.selected.length>0&&!e;return g`<div class="head" role="rowgroup">
      <div class="tr" role="row">
        ${this.selectable?g`<div class="th narrow-cell" role="columnheader">
                <label class="pick">
                  <input
                    type="checkbox"
                    aria-label=${j(`table.select_all`)}
                    .checked=${e}
                    .indeterminate=${t}
                    @change=${e=>this.#l(e.target.checked)}
                  />
                </label>
              </div>`:v}
        ${this.columns.map(e=>g`<div
              class="th"
              role="columnheader"
              data-align=${e.align??`start`}
              aria-sort=${this.#u(e)??v}
              style=${e.width?`inline-size:${e.width}`:``}
            >
              ${e.sortable?g`<button
                      class="sort-btn"
                      type="button"
                      @click=${()=>this.#o(e.key)}
                    >
                      ${e.label}
                      <hpu-icon
                        class="sort-icon"
                        size="xs"
                        .path=${this.sort?.field===e.key?this.sort.direction===`asc`?ha:ma:uo}
                      ></hpu-icon>
                    </button>`:e.label}
            </div>`)}
        ${this.rowActions?g`<div class="th narrow-cell" role="columnheader">
                <span class="vh">${j(`common.more`)}</span>
              </div>`:v}
      </div>
    </div>`}#m(e){let t=String(ms(e,this.rowKey)),n=this.selected.includes(t),r=typeof this.rowActions==`function`?this.rowActions(e):this.rowActions;return g`<div
      class="tr"
      role="row"
      aria-selected=${this.selectable?String(n):v}
      ?data-selected=${n}
      ?data-clickable=${this.rowsClickable}
      @click=${this.rowsClickable?t=>{t.composedPath().some(e=>e instanceof HTMLElement&&e.matches(`input,button,hpu-menu,a`))||this.dispatchEvent(new CustomEvent(`hpu-row-click`,{detail:{row:e},bubbles:!0,composed:!0}))}:v}
    >
      ${this.selectable?g`<div class="td narrow-cell pick-cell" role="cell">
              <label class="pick">
                <input
                  type="checkbox"
                  aria-label=${j(`table.select_row`)}
                  .checked=${n}
                  @change=${e=>this.#c(t,e.target.checked)}
                />
              </label>
            </div>`:v}
      ${this.columns.map(t=>{let n=t.render?t.render(e):ms(e,t.key),r=n==null||n===``;return g`<div
          class="td"
          role="cell"
          data-align=${t.align??`start`}
          ?data-primary=${t.primary}
          ?data-nowrap=${t.nowrap}
          ?data-empty=${r}
        >
          ${t.primary?v:g`<span class="label" aria-hidden="true">${t.label}</span>`}
          <span class="value">${r?t.emptyText??this.emptyCell:n}</span>
        </div>`})}
      ${r?g`<div class="td narrow-cell actions-cell" role="cell">
              <hpu-menu
                .items=${r}
                label=${j(`common.more`)}
                @hpu-select=${t=>{t.stopPropagation(),this.dispatchEvent(new CustomEvent(`hpu-row-action`,{detail:{id:t.detail.id,row:e},bubbles:!0,composed:!0}))}}
              ></hpu-menu>
            </div>`:v}
    </div>`}#h(){if(!this.footer.length||!this.columns.length)return v;let e=this.columns[this.columns.length-1].key;return g`<div class="foot" role="rowgroup">
      ${this.footer.map(t=>{let n=this.columns.some(e=>e.key===t.column)?t.column:e;return g`<div class="tr" role="row">
          ${this.selectable?g`<div class="td fempty" role="cell"></div>`:v}
          ${this.columns.map((e,r)=>{let i=r===0,a=e.key===n;return!i&&!a?g`<div class="td fempty" role="cell"></div>`:g`<div
              class=${i&&!a?`td flabel`:`td`}
              role=${i?`rowheader`:`cell`}
              data-align=${i&&!a?`start`:e.align??`start`}
              ?data-nowrap=${e.nowrap}
            >
              ${i?g`<span class="value">${t.label}</span>`:v}
              ${i&&a?` `:v}
              ${a?g`<span class="value">${t.value}</span>`:v}
            </div>`})}
          ${this.rowActions?g`<div class="td fempty" role="cell"></div>`:v}
        </div>`})}
    </div>`}connectedCallback(){super.connectedCallback(),typeof ResizeObserver<`u`&&(this.#n=new ResizeObserver(()=>this.#g()),this.#n.observe(this)),this.#_()}disconnectedCallback(){this.#n?.disconnect(),this.#t?.(),this.#t=void 0,this.#e++,super.disconnectedCallback()}willUpdate(e){(e.has(`query`)||e.has(`sort`)||e.has(`pageSize`))&&this.dataSource&&this.page!==0&&!e.has(`page`)&&(this.page=0)}updated(e){e.has(`dataSource`)?(this.#_(),this.#v(!0)):this.dataSource&&(e.has(`query`)||e.has(`sort`)||e.has(`pageSize`)||e.has(`page`))&&this.#v(!0),(e.has(`virtual`)||e.has(`maxHeight`))&&this.#g()}#g(){this.narrow=this.clientWidth>0&&this.clientWidth<=640,this.scroller&&(this.viewport=this.scroller.clientHeight)}#_(){this.#t?.(),this.#t=this.dataSource?.subscribe?.(()=>void this.#v(!1))}async#v(e){let t=this.dataSource;if(!t)return;let n=++this.#e;e&&(this.busy=!0);try{let e=await t.query({page:this.page,pageSize:this.pageSize,sort:this.sort,search:this.query.search||void 0,filters:this.query.filters});if(n!==this.#e)return;this.loaded=e.rows,this.total=e.total,this.failure=``,this.dispatchEvent(new CustomEvent(`hpu-data`,{detail:{total:e.total,facets:e.facets},bubbles:!0,composed:!0}))}catch(e){if(n!==this.#e)return;this.failure=P(e),this.dispatchEvent(new CustomEvent(`hpu-error`,{detail:{message:this.failure},bubbles:!0,composed:!0}))}finally{n===this.#e&&(this.busy=!1)}}#y(){if(!this.dataSource||this.total<=this.pageSize)return v;let e=this.page*this.pageSize+1,t=Math.min(this.total,(this.page+1)*this.pageSize);return g`<div class="pager">
      <span>${j(`table.page_of`,{from:e,to:t,total:this.total})}</span>
      <hpu-icon-button
        .path=${to}
        label=${j(`table.previous`)}
        ?disabled=${this.page===0}
        @hpu-click=${()=>--this.page}
      ></hpu-icon-button>
      <hpu-icon-button
        .path=${no}
        label=${j(`table.next`)}
        ?disabled=${t>=this.total}
        @hpu-click=${()=>this.page+=1}
      ></hpu-icon-button>
    </div>`}#b(){let e=this.#i;if(!this.virtual||this.narrow)return ts(e,e=>String(ms(e,this.rowKey)),e=>this.#m(e));let t=ns(this.scrollPos,this.viewport||512,this.rowHeight,e.length),n=e=>e>0?g`<div class="tr spacer" role="presentation" aria-hidden="true">
            <div class="td" role="presentation" style="block-size:${e}px"></div>
          </div>`:v;return g`${n(t.before)}${ts(e.slice(t.start,t.end),e=>String(ms(e,this.rowKey)),e=>this.#m(e))}${n(t.after)}`}render(){let e=this.#r,t=this.loading||this.busy,n=!t&&!this.failure&&e.length===0,r=this.dataSource?this.total:e.length;return g`
      <div class="wrap">
        ${this.#f()}
        ${this.failure?g`<hpu-callout class="error" tone="danger">${this.failure}</hpu-callout>`:v}
        <div
          class="scroll"
          style="--_max:${this.maxHeight};--_rh:${this.rowHeight}px"
          tabindex=${this.virtual&&!this.narrow?`0`:v}
          role=${this.virtual&&!this.narrow?`region`:v}
          aria-label=${this.virtual&&!this.narrow&&this.label?this.label:v}
          @scroll=${this.virtual?e=>{let t=e.currentTarget;this.scrollPos=t.scrollTop,this.viewport=t.clientHeight}:v}
        >
          <div
            class="table"
            role="table"
            aria-label=${this.label||v}
            aria-busy=${t?`true`:`false`}
            aria-rowcount=${r+1}
          >
            ${this.#p()}
            <div class="body" role="rowgroup">${this.#b()}</div>
            ${this.#h()}
          </div>
        </div>
        ${t&&e.length===0?g`<div class="state"><hpu-skeleton lines="4"></hpu-skeleton></div>`:v}
        ${n?g`<div class="state">
                <slot name="empty"
                  ><hpu-empty-state
                    .icon=${fo}
                    heading=${this.emptyHeading||j(`table.empty`)}
                    description=${this.emptyDescription}
                  ></hpu-empty-state
                ></slot>
              </div>`:v}
        ${this.#y()}
        <div class="vh" role="status" aria-live="polite">${this.#d()}</div>
      </div>
    `}};k([b({attribute:!1})],z.prototype,`columns`,void 0),k([b({attribute:!1})],z.prototype,`rows`,void 0),k([b({attribute:!1})],z.prototype,`footer`,void 0),k([b()],z.prototype,`label`,void 0),k([b({attribute:`row-key`})],z.prototype,`rowKey`,void 0),k([b({attribute:!1})],z.prototype,`sort`,void 0),k([b({type:Boolean,attribute:`manual-sort`})],z.prototype,`manualSort`,void 0),k([b({type:Boolean})],z.prototype,`selectable`,void 0),k([b({attribute:!1})],z.prototype,`selected`,void 0),k([b({attribute:!1})],z.prototype,`rowActions`,void 0),k([b({type:Boolean,reflect:!0})],z.prototype,`loading`,void 0),k([b({type:Boolean,attribute:`rows-clickable`})],z.prototype,`rowsClickable`,void 0),k([b({attribute:`empty-heading`})],z.prototype,`emptyHeading`,void 0),k([b({attribute:`empty-description`})],z.prototype,`emptyDescription`,void 0),k([b({attribute:`empty-cell`})],z.prototype,`emptyCell`,void 0),k([b({attribute:!1})],z.prototype,`dataSource`,void 0),k([b({attribute:!1})],z.prototype,`query`,void 0),k([b({type:Number,attribute:`page-size`})],z.prototype,`pageSize`,void 0),k([b({type:Boolean,reflect:!0})],z.prototype,`virtual`,void 0),k([b({type:Number,attribute:`row-height`})],z.prototype,`rowHeight`,void 0),k([b({attribute:`max-height`})],z.prototype,`maxHeight`,void 0),k([x()],z.prototype,`loaded`,void 0),k([x()],z.prototype,`total`,void 0),k([x()],z.prototype,`page`,void 0),k([x()],z.prototype,`busy`,void 0),k([x()],z.prototype,`failure`,void 0),k([x()],z.prototype,`scrollPos`,void 0),k([x()],z.prototype,`viewport`,void 0),k([x()],z.prototype,`narrow`,void 0),k([S(`.scroll`)],z.prototype,`scroller`,void 0),z=k([O(`hpu-data-table`)],z);function _s(e){if(e.matches(`:disabled`)||e.getAttribute(`tabindex`)===`-1`||e.hidden||e.closest(`[inert]`))return!1;let t=getComputedStyle(e);return t.visibility!==`hidden`&&t.display!==`none`}function ec(e){let t=[],n=e=>{for(let t of Array.from(e.children)){if(t instanceof HTMLSlotElement){let e=t.assignedElements({flatten:!0});if(e.length){for(let t of e)r(t);continue}}r(t)}},r=e=>{e instanceof HTMLElement&&e.matches(`a[href], area[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]`)&&_s(e)&&t.push(e),e.shadowRoot?n(e.shadowRoot):n(e)};return n(e),t}function tc(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}function nc(e,t={}){let n=tc(),r=e.shadowRoot??e,i=t=>{if(t.key!==`Tab`)return;let n=ec(r);if(!n.length){t.preventDefault(),e.focus();return}let i=n[0],a=n[n.length-1],o=tc();t.shiftKey&&(o===i||!n.includes(o))?(t.preventDefault(),a.focus()):t.shiftKey||o!==a&&n.includes(o)||(t.preventDefault(),i.focus())};e.addEventListener(`keydown`,i),e.hasAttribute(`tabindex`)||(e.tabIndex=-1),(t.initialFocus??ec(r)[0]??e).focus();let a=!1;return()=>{a||(a=!0,e.removeEventListener(`keydown`,i),t.restoreFocus!==!1&&n?.isConnected&&n.focus())}}var rc=0,ic;function ac(){let e=document.documentElement;if(rc++===0){ic={overflow:e.style.overflow,paddingInlineEnd:e.style.paddingInlineEnd};let t=window.innerWidth-e.clientWidth;e.style.overflow=`hidden`,t>0&&(e.style.paddingInlineEnd=`${t}px`)}let t=!1;return()=>{t||(t=!0,--rc===0&&ic&&(e.style.overflow=ic.overflow,e.style.paddingInlineEnd=ic.paddingInlineEnd,ic=void 0))}}var oc=0,B=class extends y{constructor(...e){super(...e),this.open=!1,this.heading=``,this.size=`md`,this.hideClose=!1,this.fullscreenMobile=!1,this.hasActions=!1,this.#e=`hpu-modal-title-${oc++}`}#e;#t;#n;static{this.styles=o`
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
  `}render(){return g`<dialog
      aria-labelledby=${this.#e}
      @cancel=${this.#s}
      @click=${this.#c}
    >
      <div class="head">
        <h2 id=${this.#e}>${this.heading}</h2>
        ${this.hideClose?v:g`<hpu-icon-button
                .path=${ro}
                .label=${j(`common.close`)}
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
    </dialog>`}updated(e){e.has(`open`)&&(this.open&&!this.dialog.open?this.#r():!this.open&&this.dialog.open&&this.#i())}disconnectedCallback(){super.disconnectedCallback(),this.#a()}#r(){this.dialog.showModal(),this.#n=ac();let e=this.querySelector(`[autofocus]`);this.#t=nc(this.dialog,{initialFocus:e})}#i(){this.#a(),this.dialog.close()}#a(){this.#t?.(),this.#n?.(),this.#t=this.#n=void 0}#o(e){let t=new CustomEvent(`hpu-close`,{detail:{reason:e},bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(t)&&(this.open=!1)}#s(e){e.preventDefault(),this.#o(`escape`)}#c(e){e.target===this.dialog&&this.#o(`backdrop`)}};k([b({type:Boolean,reflect:!0})],B.prototype,`open`,void 0),k([b()],B.prototype,`heading`,void 0),k([b({reflect:!0})],B.prototype,`size`,void 0),k([b({type:Boolean,attribute:`hide-close`})],B.prototype,`hideClose`,void 0),k([b({type:Boolean,reflect:!0,attribute:`fullscreen-mobile`})],B.prototype,`fullscreenMobile`,void 0),k([x()],B.prototype,`hasActions`,void 0),k([S(`dialog`)],B.prototype,`dialog`,void 0),B=k([O(`hpu-modal`)],B);var V=class extends y{constructor(...e){super(...e),this.heading=``,this.message=``,this.tone=`primary`,this.confirmLabel=``,this.cancelLabel=``,this.open=!1}render(){let e=(this.initialFocus??(this.tone===`danger`?`cancel`:`confirm`))===`cancel`;return g`<hpu-modal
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
        >${this.cancelLabel||j(`common.cancel`)}</hpu-button
      >
      <hpu-button
        slot="actions"
        variant="filled"
        tone=${this.tone}
        ?autofocus=${!e}
        @hpu-click=${()=>this.#e(!0)}
        >${this.confirmLabel||j(`common.confirm`)}</hpu-button
      >
    </hpu-modal>`}#e(e){this.open=!1,this.dispatchEvent(new CustomEvent(`hpu-confirm-result`,{detail:{confirmed:e},bubbles:!0,composed:!0}))}};k([b()],V.prototype,`heading`,void 0),k([b()],V.prototype,`message`,void 0),k([b()],V.prototype,`tone`,void 0),k([b({attribute:`confirm-label`})],V.prototype,`confirmLabel`,void 0),k([b({attribute:`cancel-label`})],V.prototype,`cancelLabel`,void 0),k([b({type:Boolean})],V.prototype,`open`,void 0),k([b({attribute:`initial-focus`})],V.prototype,`initialFocus`,void 0),V=k([O(`hpu-confirm`)],V);function sc(e){return new Promise(t=>{let n=document.createElement(`hpu-confirm`);n.heading=e.title,n.message=e.message,n.tone=e.tone??`primary`,n.confirmLabel=e.confirmLabel??``,n.cancelLabel=e.cancelLabel??``,n.initialFocus=e.initialFocus,n.addEventListener(`hpu-confirm-result`,e=>{t(e.detail.confirmed),setTimeout(()=>n.remove(),0)}),(e.host??document.body).append(n),n.updateComplete.then(()=>n.open=!0)})}var cc=e=>e===`date`||e===`time`||e===`datetime-local`,H=class extends I{constructor(...e){super(...e),this.type=`text`,this.autocomplete=``,this.inputmode=``,this.pattern=``,this.icon=``,this.hasEnd=!1}static{this.styles=[...I.styles,o`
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
    `]}renderControl({id:e,describedBy:t}){let n=g`<input
      class=${[`control`,this.icon&&`has-icon`,this.value&&`has-value`,cc(this.type)&&`date`].filter(Boolean).join(` `)}
      part="control"
      id=${e}
      .type=${this.type}
      .value=${os(this.value)}
      name=${this.name||v}
      placeholder=${this.placeholder||v}
      autocomplete=${this.autocomplete||v}
      inputmode=${this.inputmode||v}
      pattern=${this.pattern||v}
      maxlength=${A(this.maxlength)}
      ?required=${this.required}
      ?disabled=${this.disabled}
      ?readonly=${this.readonly}
      aria-invalid=${this.error?`true`:`false`}
      aria-describedby=${A(t)}
      @input=${this.onInput}
      @change=${this.onChange}
    />`,r=this.icon?g`<span class="wrap"
          ><span class="icon"><hpu-icon .path=${this.icon}></hpu-icon></span>${n}</span
        >`:n;return g`<span class="row ${this.hasEnd?`has-end`:``}"
      >${r}<span class="end"
        ><slot
          name="end"
          @slotchange=${e=>this.hasEnd=e.target.assignedElements().length>0}
        ></slot></span
    ></span>`}};k([b()],H.prototype,`type`,void 0),k([b()],H.prototype,`autocomplete`,void 0),k([b()],H.prototype,`inputmode`,void 0),k([b()],H.prototype,`pattern`,void 0),k([b({type:Number})],H.prototype,`maxlength`,void 0),k([b()],H.prototype,`icon`,void 0),k([x()],H.prototype,`hasEnd`,void 0),H=k([O(`hpu-input`)],H);var U=class extends y{constructor(...e){super(...e),this.selected=!1,this.removable=!1,this.disabled=!1,this.tone=`primary`,this.size=`md`,this.icon=``,this.noIcon=!1,this.removeLabel=``}static{this.styles=[E,D,hi,o`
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
    `]}#e(){return this.noIcon?v:this.icon?g`<hpu-icon class="lead" .path=${this.icon}></hpu-icon>`:this.selected?g`<hpu-icon class="lead check" .path=${ga}></hpu-icon>`:v}render(){return g`<span class="wrap">
      <button
        class="control"
        part="control"
        type="button"
        aria-pressed=${this.selected?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${this.#t}
      >
        ${this.noIcon?v:g`<slot name="icon">${this.#e()}</slot>`}
        <slot></slot>
        ${this.count===void 0?v:g`<span class="count">${this.count}</span>`}
      </button>
      ${this.removable?g`<button
              class="control remove"
              type="button"
              aria-label=${this.removeLabel||j(`common.dismiss`)}
              ?disabled=${this.disabled}
              @click=${this.#n}
            >
              <hpu-icon .path=${ro}></hpu-icon>
            </button>`:v}
    </span>`}#t(){this.selected=!this.selected,this.dispatchEvent(new CustomEvent(`hpu-select`,{detail:{selected:this.selected},bubbles:!0,composed:!0}))}#n(){this.dispatchEvent(new CustomEvent(`hpu-remove`,{bubbles:!0,composed:!0}))}};k([b({type:Boolean,reflect:!0})],U.prototype,`selected`,void 0),k([b({type:Number})],U.prototype,`count`,void 0),k([b({type:Boolean,reflect:!0})],U.prototype,`removable`,void 0),k([b({type:Boolean,reflect:!0})],U.prototype,`disabled`,void 0),k([b({reflect:!0})],U.prototype,`tone`,void 0),k([b({reflect:!0})],U.prototype,`size`,void 0),k([b()],U.prototype,`icon`,void 0),k([b({type:Boolean,attribute:`no-icon`,reflect:!0})],U.prototype,`noIcon`,void 0),k([b({attribute:`remove-label`})],U.prototype,`removeLabel`,void 0),U=k([O(`hpu-chip`)],U);var lc=e=>e===void 0||e===``?[]:Array.isArray(e)?e:[e],uc=e=>Object.values(e).reduce((e,t)=>e+lc(t).length,0),dc=0,W=class extends y{constructor(...e){super(...e),this.filters=[],this.value={search:``,filters:{}},this.searchLabel=``,this.searchPlaceholder=``,this.searchDebounce=250,this.advancedCount=0,this.open=!1,this.draft={},this.hasSlotted=!1,this.#e=`hpu-filters-${dc++}`,this.#o=e=>{e.composedPath().some(e=>e===this.panel||e===this.trigger)||this.#a(!1)},this.#s=e=>{if(e.key===`Escape`){if(e.composedPath().some(e=>e instanceof HTMLElement&&e.matches(`hpu-select[open]`)))return;e.stopPropagation(),this.#a()}}}#e;#t;#n;static{this.styles=o`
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
  `}disconnectedCallback(){clearTimeout(this.#t),this.#a(!1),super.disconnectedCallback()}updated(e){e.has(`open`)&&(this.open?this.#r():this.#i())}async#r(){if(this.trigger||await this.updateComplete,await this.trigger?.querySelector(`hpu-button`)?.updateComplete,!this.open||!this.panel||!this.trigger||this.panel.matches(`:popover-open`))return;this.draft=structuredClone(this.value.filters),this.panel.showPopover();let e=this.clientWidth<480;this.panel.toggleAttribute(`data-sheet`,e),e?Object.assign(this.panel.style,{inset:`auto 0 0 0`,inlineSize:`auto`,maxBlockSize:`85vh`,borderEndStartRadius:`0`,borderEndEndRadius:`0`}):(this.panel.removeAttribute(`style`),this.#n=rs(this.trigger,this.panel,{align:`end`})),document.addEventListener(`pointerdown`,this.#o,!0),document.addEventListener(`keydown`,this.#s,!0),this.panel.focus()}#i(){this.#n?.(),this.#n=void 0,document.removeEventListener(`pointerdown`,this.#o,!0),document.removeEventListener(`keydown`,this.#s,!0),this.panel?.matches(`:popover-open`)&&this.panel.hidePopover()}#a(e=!0){this.open&&(this.open=!1,this.#i(),e&&this.trigger?.querySelector(`hpu-button`)?.focus())}#o;#s;#c(e){this.value=e,this.dispatchEvent(new CustomEvent(`hpu-filter-change`,{detail:{value:e},bubbles:!0,composed:!0}))}#l(e){clearTimeout(this.#t),this.searchDraft=void 0,e!==this.value.search&&this.#c({...this.value,search:e})}#u(e){e.stopPropagation(),this.searchDraft=e.detail.value,clearTimeout(this.#t),this.#t=setTimeout(()=>this.#l(e.detail.value),this.searchDebounce)}#d(e,t){let n=lc(this.draft[e.key]),r=n.includes(t),i=e.multiple?r?n.filter(e=>e!==t):[...n,t]:r?[]:[t],a={...this.draft};i.length?a[e.key]=e.multiple?i:i[0]:delete a[e.key],this.draft=a}#f(e,t){let n={...this.draft};t.length?n[e.key]=e.multiple?t:t[0]:delete n[e.key],this.draft=n}#p(){this.#c({...this.value,filters:this.draft}),this.#a()}#m(){this.#h>0||this.value.search?(clearTimeout(this.#t),this.searchDraft=void 0,this.dispatchEvent(new CustomEvent(`hpu-reset`,{bubbles:!0,composed:!0})),this.#c({search:``,filters:{}}),this.#a()):this.draft={}}get#h(){return uc(this.value.filters)+this.advancedCount}#g(e){let t=lc(this.draft[e.key]),n=e.options.map(t=>{let n=t.count??this.facets?.[e.key]?.[t.value];return{value:t.value,label:n===void 0?t.label:`${t.label} (${n})`}});return g`<hpu-select
      size="sm"
      clearable
      label=${e.label}
      ?multiple=${e.multiple}
      ?searchable=${e.searchable}
      search-mode=${e.searchMode??v}
      .options=${n}
      .value=${t[0]??``}
      .values=${t}
      @hpu-change=${t=>{t.stopPropagation(),this.#f(e,t.detail.values??(t.detail.value?[t.detail.value]:[]))}}
    ></hpu-select>`}#_(e){if(e.type===`select`)return this.#g(e);let t=lc(this.draft[e.key]);return g`<div role="group" aria-labelledby="${this.#e}-${e.key}">
      <span class="group-label" id="${this.#e}-${e.key}">${e.label}</span>
      <div class="chips">
        ${e.options.map(n=>g`<hpu-chip
            size="sm"
            .count=${n.count??this.facets?.[e.key]?.[n.value]}
            ?selected=${t.includes(n.value)}
            @hpu-select=${t=>{t.stopPropagation(),this.#d(e,n.value)}}
            >${n.label}</hpu-chip
          >`)}
      </div>
    </div>`}render(){let e=this.#h,t=e>0||!!this.value.search||uc(this.draft)>0;return g`
      <div class="bar">
        <hpu-input
          type="search"
          hide-label
          .icon=${so}
          label=${this.searchLabel||j(`common.search`)}
          placeholder=${this.searchPlaceholder||j(`common.search`)}
          .value=${this.searchDraft??this.value.search}
          @hpu-input=${this.#u}
          @hpu-change=${e=>{e.stopPropagation(),this.#l(e.detail.value)}}
        ></hpu-input>
        ${this.filters.length||this.hasSlotted?g`<span class="trigger">
                <hpu-button
                  variant="outlined"
                  tone="gray"
                  aria-label=${j(`filter.title`)}
                  haspopup="dialog"
                  expanded=${this.open?`true`:`false`}
                  @click=${()=>this.open=!this.open}
                >
                  <hpu-icon slot="icon" .path=${ao}></hpu-icon>
                  ${j(`filter.title`)}
                </hpu-button>
                ${e?g`<hpu-badge class="count" tone="primary" size="sm">${e}</hpu-badge>`:v}
              </span>`:v}
      </div>
      <div
        class="panel"
        popover="manual"
        role="dialog"
        aria-label=${j(`filter.title`)}
        tabindex="-1"
      >
        <div class="panel-head">
          <h2 class="panel-title">${j(`filter.title`)}</h2>
          <span class="panel-actions">
            ${t?g`<hpu-button variant="text" tone="danger" size="sm" @click=${this.#m}
                    >${j(`common.reset`)}</hpu-button
                  >`:v}
            <hpu-icon-button
              class="close"
              .path=${ro}
              .label=${j(`common.close`)}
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
          <hpu-button @click=${this.#p}>${j(`filter.apply`)}</hpu-button>
        </div>
      </div>
      <span class="vh" role="status" aria-live="polite"
        >${e?j(`filter.active_count`,{count:e}):``}</span
      >
    `}};k([b({attribute:!1})],W.prototype,`filters`,void 0),k([b({attribute:!1})],W.prototype,`value`,void 0),k([b({attribute:!1})],W.prototype,`facets`,void 0),k([b({attribute:`search-label`})],W.prototype,`searchLabel`,void 0),k([b({attribute:`search-placeholder`})],W.prototype,`searchPlaceholder`,void 0),k([b({type:Number,attribute:`search-debounce`})],W.prototype,`searchDebounce`,void 0),k([b({type:Number,attribute:`advanced-count`})],W.prototype,`advancedCount`,void 0),k([b({type:Boolean,reflect:!0})],W.prototype,`open`,void 0),k([x()],W.prototype,`draft`,void 0),k([x()],W.prototype,`searchDraft`,void 0),k([x()],W.prototype,`hasSlotted`,void 0),k([S(`.panel`)],W.prototype,`panel`,void 0),k([S(`.trigger`)],W.prototype,`trigger`,void 0),W=k([O(`hpu-filter-bar`)],W);var G=class extends y{constructor(...e){super(...e),this.heading=``,this.description=``,this.icon=``,this.headingLevel=2,this.collapsible=!1,this.open=!0,this.compact=!1,this.aside=!1,this.plain=!1,this.hasFooter=!1,this.hasIconSlot=!1}static{this.styles=[E,hi,o`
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
    `]}render(){let e=g`<slot name="icon" @slotchange=${this.#e}
      >${this.icon?g`<hpu-icon .path=${this.icon}></hpu-icon>`:v}</slot
    >`,t=g`<span class="heading">${this.heading}</span>`;return g`<div class="section">
      <div class="head" @click=${this.#n}>
        <span class="lead" ?hidden=${!this.icon&&!this.hasIconSlot}>${e}</span>
        <div class="titles">
          <div role="heading" aria-level=${this.headingLevel}>
            ${this.collapsible?g`<button
                    class="toggle control"
                    type="button"
                    aria-expanded=${this.open?`true`:`false`}
                    aria-controls="body"
                    @click=${e=>{e.stopPropagation(),this.#r()}}
                  >
                    ${t}
                  </button>`:t}
          </div>
          ${this.description?g`<p class="description">${this.description}</p>`:v}
        </div>
        <div class="actions"><slot name="actions"></slot></div>
        ${this.collapsible?g`<span class="chevron" aria-hidden="true"
                ><hpu-icon .path=${eo}></hpu-icon
              ></span>`:v}
      </div>
      <div class="panel" id="body" ?hidden=${!this.open}>
        <div class="content"><slot></slot></div>
        <div class="footer" ?hidden=${!this.hasFooter}>
          <slot name="footer" @slotchange=${this.#t}></slot>
        </div>
      </div>
    </div>`}#e(e){this.hasIconSlot=e.target.assignedNodes().length>0}#t(e){this.hasFooter=e.target.assignedNodes().length>0}#n(e){this.collapsible&&(e.composedPath().some(e=>e instanceof HTMLElement&&e.classList.contains(`actions`))||this.#r())}#r(){this.open=!this.open,this.dispatchEvent(new CustomEvent(`hpu-toggle`,{detail:{open:this.open},bubbles:!0,composed:!0}))}};k([b()],G.prototype,`heading`,void 0),k([b()],G.prototype,`description`,void 0),k([b()],G.prototype,`icon`,void 0),k([b({type:Number,attribute:`heading-level`})],G.prototype,`headingLevel`,void 0),k([b({type:Boolean})],G.prototype,`collapsible`,void 0),k([b({type:Boolean,reflect:!0})],G.prototype,`open`,void 0),k([b({type:Boolean,reflect:!0})],G.prototype,`compact`,void 0),k([b({type:Boolean,reflect:!0})],G.prototype,`aside`,void 0),k([b({type:Boolean,reflect:!0})],G.prototype,`plain`,void 0),k([b({reflect:!0})],G.prototype,`tone`,void 0),k([x()],G.prototype,`hasFooter`,void 0),k([x()],G.prototype,`hasIconSlot`,void 0),G=k([O(`hpu-section`)],G);var K=class extends y{constructor(...e){super(...e),this.heading=``,this.description=``,this.icon=``,this.aside=!1,this.compact=!1,this.plain=!1,this.columns=1}static{this.styles=o`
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
  `}render(){return g`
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
    `}};k([b()],K.prototype,`heading`,void 0),k([b()],K.prototype,`description`,void 0),k([b()],K.prototype,`icon`,void 0),k([b({type:Boolean,reflect:!0})],K.prototype,`aside`,void 0),k([b({type:Boolean,reflect:!0})],K.prototype,`compact`,void 0),k([b({type:Boolean,reflect:!0})],K.prototype,`plain`,void 0),k([b({type:Number,reflect:!0})],K.prototype,`columns`,void 0),K=k([O(`hpu-form-section`)],K);var fc=class extends y{constructor(...e){super(...e),this.dirty=!1,this.snapshot=``,this.hasActions=!1,this.#e=!1,this.#i=()=>{this.#e&&this.#a(JSON.stringify(this.values)!==this.snapshot)}}#e;static{this.styles=o`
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
  `}render(){return g`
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
    `}get controls(){return[...this.querySelectorAll(`[name]`)].filter(e=>!e.disabled)}get values(){let e={};for(let t of this.controls){let n=t.name;n&&(e[n]=typeof t.checked==`boolean`?t.checked:t.multiple&&Array.isArray(t.values)?[...t.values]:t.value??``)}return e}markClean(){this.snapshot=JSON.stringify(this.values),this.#a(!1)}reset(){let e=JSON.parse(this.snapshot||`{}`);for(let t of this.controls){let n=t.name;if(!n||!(n in e))continue;let r=e[n];typeof t.checked==`boolean`?t.checked=r===!0:t.multiple&&Array.isArray(r)?t.values=[...r]:t.value=String(r)}this.#a(!1),this.dispatchEvent(new CustomEvent(`hpu-reset`,{bubbles:!0,composed:!0}))}submit(){let e=this.controls.filter(e=>e.checkValidity&&!e.checkValidity());return e.length?(e[0].reportValidity?.(),e[0].focus(),this.dispatchEvent(new CustomEvent(`hpu-invalid`,{detail:{fields:e.map(e=>e.name)},bubbles:!0,composed:!0})),!1):(this.dispatchEvent(new CustomEvent(`hpu-submit`,{detail:{values:this.values},bubbles:!0,composed:!0})),!0)}async#t(){this.#e||(await Promise.all(this.controls.map(e=>e.updateComplete)),this.#e||(this.#e=!0,this.markClean()))}#n(e){if(e.key!==`Enter`||e.defaultPrevented||e.isComposing)return;let t=e.composedPath()[0];t?.tagName!==`INPUT`||[`button`,`checkbox`,`radio`].includes(t.type)||(e.preventDefault(),this.submit())}#r(e){let t=e.composedPath().find(e=>e instanceof HTMLElement&&e.tagName===`HPU-BUTTON`);if(!t||t.disabled)return;let n=t.type;n===`submit`?this.submit():n===`reset`&&this.reset()}#i;#a(e){e!==this.dirty&&(this.dirty=e,this.dispatchEvent(new CustomEvent(`hpu-dirty-change`,{detail:{dirty:e},bubbles:!0,composed:!0})))}};k([b({type:Boolean,reflect:!0})],fc.prototype,`dirty`,void 0),k([x()],fc.prototype,`snapshot`,void 0),k([x()],fc.prototype,`hasActions`,void 0),fc=k([O(`hpu-form`)],fc);var pc=class extends y{constructor(...e){super(...e),this.min=``,this.gap=`4`}static{this.styles=o`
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
  `}updated(){/^\d+(\.\d+)?(px|rem|em|ch|%|vw)$/.test(this.min)?this.style.setProperty(`--hpu-grid-min`,this.min):this.style.removeProperty(`--hpu-grid-min`)}render(){return g`<slot></slot>`}};k([b()],pc.prototype,`min`,void 0),k([b({reflect:!0})],pc.prototype,`gap`,void 0),pc=k([O(`hpu-grid`)],pc);var mc=class extends y{constructor(...e){super(...e),this.primary=``,this.secondary=``}static{this.styles=[o`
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
`))]}connectedCallback(){super.connectedCallback(),this.hasAttribute(`role`)||this.setAttribute(`role`,`listitem`)}render(){return g`<slot name="icon"></slot>
      <span class="primary">${this.primary}<slot></slot></span>
      <span class="secondary"><slot name="secondary">${this.secondary}</slot></span>`}};k([b()],mc.prototype,`primary`,void 0),k([b()],mc.prototype,`secondary`,void 0),k([b({attribute:`secondary-tone`,reflect:!0})],mc.prototype,`secondaryTone`,void 0),mc=k([O(`hpu-list-item`)],mc);var hc=class extends y{static{this.styles=o`
    :host {
      display: block;
      font-family: var(--hpu-font);
      color: var(--hpu-text);
    }
    :host([hidden]) {
      display: none;
    }
  `}connectedCallback(){super.connectedCallback(),this.hasAttribute(`role`)||this.setAttribute(`role`,`list`)}render(){return g`<slot></slot>`}};hc=k([O(`hpu-list`)],hc);var gc=class extends y{constructor(...e){super(...e),this.heading=``,this.width=`xl`,this.narrow=!1}static{this.styles=o`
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
  `}render(){return g`
      <header>
        ${this.narrow?g`<hpu-icon-button
                .path=${co}
                .label=${j(`page.menu`)}
                @hpu-click=${this.#e}
              ></hpu-icon-button>`:v}
        <h1><slot name="brand">${this.heading}</slot></h1>
        <div class="toolbar"><slot name="toolbar"></slot></div>
      </header>
      <main><slot></slot></main>
    `}#e(){let e=new CustomEvent(`hpu-menu-click`,{bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(e)&&this.dispatchEvent(new CustomEvent(`hass-toggle-menu`,{bubbles:!0,composed:!0}))}};k([b()],gc.prototype,`heading`,void 0),k([b({reflect:!0})],gc.prototype,`width`,void 0),k([b({type:Boolean,reflect:!0})],gc.prototype,`narrow`,void 0),gc=k([O(`hpu-page`)],gc);var q=class extends y{constructor(...e){super(...e),this.label=``,this.value=``,this.unit=``,this.meta=``,this.icon=``,this.tone=`gray`,this.clickable=!1,this.selected=!1,this.accent=``,this.detail=``,this.hasVisual=!1,this.narrow=!1,this.tiny=!1,this.#e=0,this.#t=typeof ResizeObserver>`u`?void 0:new ResizeObserver(([e])=>{let t=e.borderBoxSize[0].inlineSize;t&&t!==this.#e&&(this.#e=t,requestAnimationFrame(()=>{this.narrow=t<192,this.tiny=t<128,this.requestUpdate()}))})}#e;#t;connectedCallback(){super.connectedCallback(),this.#t?.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.#t?.disconnect()}static{this.shadowRootOptions={...y.shadowRootOptions,delegatesFocus:!0}}static{this.styles=[E,hi,o`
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
    `]}render(){let e=this.size===`sm`||this.size!==`md`&&this.narrow,t=e?this.tiny?`card compact tiny`:`card compact`:`card`,n=g`
      <div class="top">
        <span class="label" title=${this.label}>${this.label}</span>
        ${this.icon?g`<hpu-icon .path=${this.icon}></hpu-icon>`:v}
      </div>
      <div
        class="value"
        title=${A(e?`${this.value} ${this.unit}`.trim():void 0)}
      >
        ${this.value}${this.unit?g` <span class="unit">${this.unit}</span>`:v}
      </div>
      ${this.meta?g`<div class="meta">${this.meta}</div>`:v}
      ${this.detail?g`<div class="detail" data-tone=${A(this.detailTone)}>${this.detail}</div>`:v}
      <div class="visual ${this.hasVisual?`filled`:``}">
        <slot
          name="visual"
          @slotchange=${e=>this.hasVisual=e.target.assignedNodes().some(e=>e.nodeType===Node.ELEMENT_NODE||!!e.textContent?.trim())}
        ></slot>
      </div>
    `;return this.clickable?g`<button
          class="${t} control"
          part="card"
          type="button"
          aria-label=${A(this.accessibleLabel)}
          aria-haspopup=${A(this.haspopup)}
          aria-expanded=${A(this.expanded)}
          aria-pressed=${A(this.haspopup?void 0:this.selected?`true`:`false`)}
          @click=${this.#n}
        >
          ${n}
        </button>`:g`<div class=${t} part="card">${n}</div>`}updated(){let e=this.shadowRoot?.querySelector(`.value`);if(e&&(e.style.removeProperty(`--_fit`),this.shadowRoot?.querySelector(`.compact`)))for(let t=0;t<4&&e.scrollWidth>e.clientWidth;t++){let t=parseFloat(getComputedStyle(e).fontSize);if(t<=12)break;let n=Math.max(12,Math.floor(t*e.clientWidth/e.scrollWidth));e.style.setProperty(`--_fit`,`${n}px`)}}#n(){this.dispatchEvent(new CustomEvent(`hpu-activate`,{bubbles:!0,composed:!0}))}};k([b()],q.prototype,`label`,void 0),k([b()],q.prototype,`value`,void 0),k([b()],q.prototype,`unit`,void 0),k([b()],q.prototype,`meta`,void 0),k([b()],q.prototype,`icon`,void 0),k([b({reflect:!0})],q.prototype,`tone`,void 0),k([b({reflect:!0})],q.prototype,`size`,void 0),k([b({type:Boolean,reflect:!0})],q.prototype,`clickable`,void 0),k([b({type:Boolean,reflect:!0})],q.prototype,`selected`,void 0),k([b({reflect:!0})],q.prototype,`accent`,void 0),k([b({attribute:`accent-tone`,reflect:!0})],q.prototype,`accentTone`,void 0),k([b()],q.prototype,`detail`,void 0),k([b({attribute:`detail-tone`})],q.prototype,`detailTone`,void 0),k([b({attribute:`accessible-label`})],q.prototype,`accessibleLabel`,void 0),k([b()],q.prototype,`haspopup`,void 0),k([b()],q.prototype,`expanded`,void 0),k([x()],q.prototype,`hasVisual`,void 0),k([x()],q.prototype,`narrow`,void 0),k([x()],q.prototype,`tiny`,void 0),q=k([O(`hpu-stat-card`)],q);var _c={primary:oo,gray:oo,info:oo,success:_a,warning:fa,danger:pa},el=1,tl=class extends y{constructor(...e){super(...e),this.maxVisible=3,this.visible=[],this.#e=[],this.#t=new Map}#e;#t;static{this.styles=o`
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
  `}show(e){let t=e.action,n={id:el++,message:e.message,tone:e.tone??`info`,action:t,duration:e.duration??(t?8e3:5e3)};return this.#e.push(n),this.#n(),n.id}dismiss(e){let t=this.visible.some(t=>t.id===e);this.#i(e),this.#e=this.#e.filter(t=>t.id!==e),this.visible=this.visible.filter(t=>t.id!==e),t&&this.dispatchEvent(new CustomEvent(`hpu-dismiss`,{detail:{id:e},bubbles:!0,composed:!0})),this.#n()}render(){return g`${this.visible.map(e=>g`<div
        class="toast"
        role=${e.tone===`danger`||e.tone===`warning`?`alert`:`status`}
        style="--tone-text:var(--hpu-${e.tone}-text);--tone-border:var(--hpu-${e.tone}-border)"
        @mouseenter=${()=>this.#i(e.id)}
        @mouseleave=${()=>this.#r(e)}
        @focusin=${()=>this.#i(e.id)}
        @focusout=${()=>this.#r(e)}
      >
        <hpu-icon .path=${_c[e.tone]}></hpu-icon>
        <span class="message">${e.message}</span>
        ${e.action?g`<hpu-button variant="text" size="sm" @hpu-click=${()=>this.#a(e)}
                >${e.action.label}</hpu-button
              >`:v}
        <hpu-icon-button
          .path=${ro}
          .label=${j(`common.dismiss`)}
          size="sm"
          @hpu-click=${()=>this.dismiss(e.id)}
        ></hpu-icon-button>
      </div>`)}`}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`region`),this.setAttribute(`aria-label`,j(`toast.region`))}disconnectedCallback(){super.disconnectedCallback(),this.#t.forEach(e=>clearTimeout(e)),this.#t.clear()}#n(){for(;this.visible.length<this.maxVisible&&this.#e.length;){let e=this.#e.shift();this.visible=[...this.visible,e],this.#r(e)}}#r(e){this.#i(e.id),e.duration>0&&this.#t.set(e.id,setTimeout(()=>this.dismiss(e.id),e.duration))}#i(e){let t=this.#t.get(e);t!==void 0&&clearTimeout(t),this.#t.delete(e)}#a(e){e.action?.onAction(),this.dispatchEvent(new CustomEvent(`hpu-action`,{detail:{id:e.id},bubbles:!0,composed:!0})),this.dismiss(e.id)}};k([b({type:Number,attribute:`max-visible`})],tl.prototype,`maxVisible`,void 0),k([x()],tl.prototype,`visible`,void 0),tl=k([O(`hpu-toast`)],tl);var nl=new WeakMap;function rl(e){let{host:t=document.body,...n}=e,r=nl.get(t);return r?.isConnected&&r.parentNode===t||(r=document.createElement(`hpu-toast`),t.append(r),nl.set(t,r)),r.show(n)}function il(e,t){let n=t?.darkMode===!0;n&&e.dataset.theme!==`dark`?e.dataset.theme=`dark`:!n&&`theme`in e.dataset&&delete e.dataset.theme;let r=e.style.getPropertyValue(`--hpu-tone-text-lightness`)!==``;if(n&&!r)for(let[t,n]of Object.entries(pi()))e.style.setProperty(t,n);else if(!n&&r)for(let t of Object.keys(pi()))e.style.removeProperty(t);return n}function al(e,t){return t?{...e,config_entry_id:t}:e}async function ol(e,t){return e.connection.sendMessagePromise(al({type:`ready_home/settings`},t))}async function sl(e,t,n){return e.connection.subscribeMessage(t,al({type:`ready_home/subscribe`},n))}async function cl(e,t){return e.connection.sendMessagePromise({type:`ready_home/barcode/lookup`,barcode:t})}function ll(e){let t=e?.households;return Array.isArray(t)?t.filter(e=>!!e&&typeof e.config_entry_id==`string`&&typeof e.name==`string`):null}async function ul(e){return ll(await e.connection.sendMessagePromise({type:`ready_home/households/list`}))}async function dl(e,t){return e.connection.subscribeMessage(e=>{let n=ll(e);n&&t(n)},{type:`ready_home/households/subscribe`})}async function fl(e,t,n){return e.connection.sendMessagePromise(al({type:`ready_home/wizard/preview`,answers:t},n))}async function pl(e,t,n,r,i){return e.connection.sendMessagePromise(al({type:`ready_home/wizard/apply`,answers:t,selected:n,ignored:r},i))}async function ml(e,t){await e.connection.sendMessagePromise(al({type:`ready_home/wizard/complete`},t))}function hl(e){return e?.code===`unknown_command`}async function gl(e,t){return e.connection.subscribeMessage(t,{type:`ready_home/notifications/subscribe`})}async function _l(e,t){let n=`ids`in t?{type:`ready_home/notifications/mark_read`,ids:t.ids}:al({type:`ready_home/notifications/mark_read`,all:!0},t.configEntryId);return e.connection.sendMessagePromise(n)}async function eu(e,t){return e.connection.sendMessagePromise({type:`ready_home/notifications/dismiss`,ids:t})}function tu(e){return e[0]?.config_entry_id??null}function nu(e,t){return t!=null&&e.some(e=>e.config_entry_id===t)}function ru(e,t,n=null){return nu(e,n)?n:nu(e,t)?t:tu(e)}function iu(e,t){let n=e.filter(e=>e.setup_pending===!0&&!t.includes(e.config_entry_id));return n[n.length-1]?.config_entry_id??null}function au(e,t){return t.filter(t=>nu(e,t))}function ou(e,t){let n=e.filter(e=>e.setup_pending===!0).map(e=>e.config_entry_id);return au(e,[...new Set([...t,...n])])}function su(){return window.matchMedia?.(`(pointer: coarse), (hover: none), (max-width: 720px)`)?.matches??!1}function cu(e){return e.touch?{native:!0,searchable:!1}:{native:!1,searchable:e.options>=10&&(e.searchable??!0)}}function lu(e){let t=cu({touch:e.touch,options:e.options.length,searchable:e.searchable});return g`<hpu-select
    class=${e.className??``}
    name=${e.name??``}
    size=${e.size??v}
    title=${e.title??v}
    label=${e.label}
    ?hide-label=${e.hideLabel??!1}
    placeholder=${e.placeholder??``}
    hint=${e.hint??``}
    error=${e.error??``}
    ?required=${e.required??!1}
    ?disabled=${e.disabled??!1}
    ?native=${t.native}
    ?searchable=${t.searchable}
    search-mode=${t.searchable?`list`:v}
    .options=${e.options}
    .value=${e.value}
    @hpu-change=${t=>e.onChange(t.detail?.value??``)}
  ></hpu-select>`}function uu(e){return cu(e).native}function du(e){return cu(e).searchable}function fu(e,t,n){let r=()=>{let r=e.shadowRoot;if(r)for(let e of Array.from(r.querySelectorAll(`hpu-select`))){let r=e,i=uu({touch:t(),options:r.options?.length??0});r.native!==i&&(r.native=i);let a=n?.(r.label??``);a&&!r.placeholder&&(r.placeholder=a)}};r();let i=e.shadowRoot,a=e=>Object.assign(()=>e?.disconnect(),{refresh:r});if(!i||typeof MutationObserver>`u`)return a(null);let o=new MutationObserver(r);return o.observe(i,{childList:!0,subtree:!0}),a(o)}var J=`min(100dvh, var(--rh-vvh, 100dvh))`,pu=`var(--hpu-space-4, 16px)`,mu=`env(safe-area-inset-top, 0px)`,hu=`env(safe-area-inset-bottom, 0px)`,gu=`env(safe-area-inset-left, 0px)`,_u=`env(safe-area-inset-right, 0px)`,ed=`
  dialog { max-block-size: calc(${J} - 2 * ${pu} - ${mu} - ${hu}); inline-size: min(var(--_w, 560px), calc(100vw - 2 * ${pu} - ${gu} - ${_u})); }
  @media (max-width: 640px) {
    dialog[open] { max-block-size: calc(${J} - ${mu} - ${pu}); max-inline-size: 100vw; }
    :host([fullscreen-mobile]) dialog[open] {
      block-size: ${J};
      max-block-size: ${J};
      padding: ${mu} ${_u} ${hu} ${gu};
    }
  }
  .panel { max-block-size: min(32rem, calc(${J} - ${pu} - ${mu} - ${hu})) !important; }
  .panel[data-sheet] { max-block-size: min(calc(${J} * 0.85), calc(${J} - ${mu} - ${hu} - ${pu})) !important; }
  .popup { max-block-size: calc(${J} - ${mu} - ${hu}); }
`,td=new Map;function nd(e,t=ed){if(e&&typeof CSSStyleSheet<`u`&&`adoptedStyleSheets`in e)try{let n=td.get(t);n||(n=new CSSStyleSheet,td.set(t,n)),n.cssRules.length||n.replaceSync(t),e.adoptedStyleSheets.includes(n)||(e.adoptedStyleSheets=[...e.adoptedStyleSheets,n])}catch{}}function rd(e=document,t=window.visualViewport??null){let n=()=>{t&&e.documentElement.style.setProperty(`--rh-vvh`,`${Math.round(t.height)}px`)};return n(),t?.addEventListener(`resize`,n),()=>{t?.removeEventListener(`resize`,n),e.documentElement.style.removeProperty(`--rh-vvh`)}}var id=`/config/integrations/integration/ready_home`;function ad(e,t,n){if(e===`OTHER`)return n;try{return new Intl.DisplayNames([t],{type:`region`}).of(e)??e}catch{return e}}function od(e,t){let n=e._canWrite(),r=e._settings?.country;return g`<div class="settings-help">
    <p class="field-hint">${e._t(`settings_help.${t}`)}</p>
    ${r?g`<p class="field-hint settings-help-country">
          ${e._t(`settings_help.country`,{country:ad(r,e.hass?.language??`en`,e._t(`settings_help.country_other`))})}
        </p>`:``}
    ${n?g`<p class="field-hint">
          <a class="settings-help-link" href=${id}>${e._t(`settings_help.link`)}</a>
        </p>`:g`<p class="field-hint settings-help-admin">${e._t(`settings_help.admin_only`)}</p>`}
  </div>`}var sd=400,cd=130;function ld(e){if(e.phone)return`row`;if(e.width<=0)return`header`;let t=sd+cd*e.destinations;return e.width>=t?`header`:`row`}function ud(e,t,n){let r=e.loaded===!1?n(`switcher.option_unavailable`,{name:e.name}):e.name;return e.country?`${r} · ${ad(e.country,t,n(`settings_help.country_other`))}`:r}function dd(e){let{households:t,activeId:n}=e;if(t.length<2)return v;let r=t.find(e=>e.config_entry_id===n);return g`
    <div class="household-switcher ${e.compact?`compact`:``}">
      ${lu({touch:e.native??!1,className:`household-select`,size:e.compact?`sm`:`md`,title:r?ud(r,e.language,e.t):``,hideLabel:!0,label:e.t(`switcher.label`),options:t.map(t=>({value:t.config_entry_id,label:ud(t,e.language,e.t)})),value:n??``,searchable:!1,onChange:t=>{t&&t!==n&&e.onChange(t)}})}
    </div>
  `}var fd=new Set([`ean_13`,`ean_8`,`upc_a`,`upc_e`,`code_128`]);function pd(e,t){let n=e=>Math.round(e*1e4)/1e4;return e===`gram`&&t.calories_per_100g!=null?n(t.calories_per_100g/100):e===`kilogram`&&t.calories_per_100g!=null?n(t.calories_per_100g*10):e===`milliliter`&&t.calories_per_100ml!=null?n(t.calories_per_100ml/100):e===`liter`&&t.calories_per_100ml!=null?n(t.calories_per_100ml*10):null}function md(e){return!!e.auth?.external?.config?.hasBarCodeScanner}function hd(e,t){let n=e.auth?.external;if(!n?.config?.hasBarCodeScanner)return{done:Promise.reject(Error(`No companion barcode scanner`)),abort:()=>{}};let r=!1,i,a=new Promise(e=>{i=e}),o=n.receiveMessage,s=e=>{if(!r){r=!0;try{n.fireMessage({type:`bar_code/close`})}catch{}finally{n.receiveMessage=o}i(e)}};return n.receiveMessage=e=>{let r=e;if(r?.type===`command`&&r.command===`bar_code/scan_result`){r.id!=null&&n.fireMessage({id:r.id,type:`result`,success:!0,result:null});let e=String(r.payload?.rawValue??``).trim(),i=String(r.payload?.format??`unknown`);if(e&&function(e,t){return fd.has(e)?!0:/^\d{8,14}$/.test(t.trim())}(i,e)){s(e);return}n.fireMessage({type:`bar_code/notify`,payload:{message:t?.rejectMessage??`Not a product barcode — try an EAN/UPC code`}})}else r?.type===`command`&&r.command===`bar_code/aborted`?(r.id!=null&&n.fireMessage({id:r.id,type:`result`,success:!0,result:null}),s(null)):o.call(n,e)},n.fireMessage({type:`bar_code/scan`,payload:{title:t?.title??`Scan barcode`,description:t?.description??`Point the camera at a product barcode`,alternative_option_label:t?.alternativeOptionLabel??`Enter manually`}}),{done:a,abort:()=>s(null)}}function gd(e,t,n=`Food`){let r={...e},i=[t.brand,t.name].filter(Boolean).join(` `).trim();if(!(r.name||``).trim()&&i&&(r.name=i),(r.category||``).trim()||(r.category=n),!(r.contents_per_unit||``).trim()&&t.contents_per_unit!=null&&(r.contents_per_unit=String(t.contents_per_unit)),(r.contents_unit||``).trim()||(r.contents_unit=t.contents_unit?.trim()||`gram`),!(r.calories_per_content||``).trim()){let e=pd(r.contents_unit,t);e!=null&&(r.calories_per_content=String(e))}return r}function _d(e){if(typeof e==`object`&&e){let t=e;if(t.code===`not_found`)return!0;let n=typeof t.message==`string`?t.message.toLowerCase():``;if(n.includes(`product not found`)||n.includes(`not found`))return!0}return!!(typeof e==`string`&&/not found/i.test(e))}var ef=`No product found for this barcode.`;function tf(e,t){let n=e.trim().toLowerCase();return!n||!t?`none`:(t.water_categories??[]).some(e=>e.trim().toLowerCase()===n)?`water`:(t.food_categories??[]).some(e=>e.trim().toLowerCase()===n)?`food`:(t.pet_food_categories??[]).some(e=>e.trim().toLowerCase()===n)?`pet_food`:`none`}function nf(e){return e===`food`||e===`none`}function rf(e){let t=!1,n=``;for(let r of e)r>=`0`&&r<=`9`?n+=r:r!==`,`&&r!==`.`||t||(t=!0,n+=r);return n}function Y(e){let t=String(e??``).trim();return/^(\d+([.,]\d*)?|[.,]\d+)$/.test(t)?Number(t.replace(`,`,`.`)):NaN}function af(e){let t=Number(e);return Number.isNaN(t)?`—`:Math.abs(t-Math.round(t))<.05?String(Math.round(t)):String(Math.round(t*100)/100)}function of(e,t){return t===`liter`?e:t===`milliliter`?e/1e3:null}function sf(e){if(e.contents_per_unit!=null&&e.contents_unit){let t=of(e.contents_per_unit,e.contents_unit);if(t!=null)return e.quantity*t}return e.unit===`liter`?e.quantity:e.unit===`milliliter`?e.quantity/1e3:e.liters_per_unit==null?null:e.quantity*e.liters_per_unit}function cf(e){if(e.contents_per_unit!=null&&e.contents_unit){let t=function(e,t){return t===`gram`?e:t===`kilogram`?e*1e3:null}(e.contents_per_unit,e.contents_unit);if(t!=null)return e.quantity*t}return e.unit===`gram`?e.quantity:e.unit===`kilogram`?e.quantity*1e3:null}function lf(e){return e.contents_per_unit!=null&&e.calories_per_content!=null?e.quantity*e.contents_per_unit*e.calories_per_content:e.calories_per_unit==null?null:e.quantity*e.calories_per_unit}function uf(e,t){if(t===`food`){let t=lf(e);return t==null?``:`${af(t)} kcal`}if(t===`water`){let t=sf(e);return t==null?``:`${af(t)} L`}if(t===`pet_food`){let t=cf(e);return t==null?``:`${af(t)} g`}let n=[],r=lf(e);r!=null&&n.push(`${af(r)} kcal`);let i=sf(e);return i!=null&&n.push(`${af(i)} L`),n.join(` · `)}function df(e,t){let n={},r=t.contents_per_unit.trim(),i=t.contents_unit.trim(),a=t.calories_per_content.trim(),o=Y(r),s=Y(a);if(e===`food`||e===`water`||e===`pet_food`)(r===``||Number.isNaN(o)||o<=0)&&(n.contents_per_unit=`Contents per unit is required`),i?e===`water`&&i!==`liter`&&i!==`milliliter`?n.contents_unit=`Water contents must be liter or milliliter`:e===`pet_food`&&i!==`gram`&&i!==`kilogram`&&(n.contents_unit=`Pet food contents must be gram or kilogram`):n.contents_unit=`Contents unit is required`;else{let e=r!==``,t=!!i;(e||t)&&((!e||Number.isNaN(o)||o<=0)&&(n.contents_per_unit=`Enter contents per unit or clear both fields`),t||(n.contents_unit=`Select a contents unit or clear both fields`))}return e===`food`?(a===``||Number.isNaN(s)||s<0)&&(n.calories_per_content=`Calories per contents unit is required`):e===`none`&&a!==``&&(Number.isNaN(s)||s<0)&&(n.calories_per_content=`Enter a valid calorie value`),n}function ff(e,t){let n={},r=t.contents_per_unit.trim(),i=t.contents_unit.trim(),a=t.calories_per_content.trim();return e===`water`||e===`pet_food`?(n.contents_per_unit=Y(r),n.contents_unit=i,n.calories_per_content=null,n.calories_per_unit=null,n):e===`food`?(n.contents_per_unit=Y(r),n.contents_unit=i,n.calories_per_content=Y(a),n):(r&&i?(n.contents_per_unit=Y(r),n.contents_unit=i):(n.contents_per_unit=null,n.contents_unit=null,n.liters_per_unit=null),a?n.calories_per_content=Y(a):(n.calories_per_content=null,n.calories_per_unit=null),n)}function pf(e,t){return t?t.expired.some(t=>t.id===e.id)?`expired`:t.within_urgent.some(t=>t.id===e.id)?`urgent`:t.within_expiring.some(t=>t.id===e.id)?`expiring`:t.low_stock.some(t=>t.id===e.id)?`low`:``:``}function mf(e,t,n,r){let i=[...e],a=r.search.trim().toLowerCase();a&&(i=i.filter(e=>e.name.toLowerCase().includes(a)||e.location.toLowerCase().includes(a)||e.category.toLowerCase().includes(a)||(e.barcode||``).toLowerCase().includes(a)||(e.notes||``).toLowerCase().includes(a))),r.filterLocation&&(i=i.filter(e=>e.location.toLowerCase()===r.filterLocation.toLowerCase())),r.filterCategory&&(i=i.filter(e=>e.category.toLowerCase()===r.filterCategory.toLowerCase())),r.filterReadiness&&(i=i.filter(e=>tf(e.category,n)===r.filterReadiness));let o=(Array.isArray(r.filterStatus)?r.filterStatus:[r.filterStatus]).filter(e=>e&&e!==`all`);if(o.length){let e=new Set;for(let n of o)n===`expired`?t?.expired.forEach(t=>e.add(t.id)):n===`urgent`?t?.within_urgent.forEach(t=>e.add(t.id)):n===`expiring_soon`?t?.within_expiring.forEach(t=>e.add(t.id)):n===`expiring`?(t?.within_urgent.forEach(t=>e.add(t.id)),t?.within_expiring.forEach(t=>e.add(t.id))):n===`low_stock`&&t?.low_stock.forEach(t=>e.add(t.id));i=i.filter(t=>e.has(t.id))}return i.sort((e,t)=>r.sort===`quantity`?e.quantity-t.quantity:r.sort===`expiry`?(e.expiry_date||`9999`).localeCompare(t.expiry_date||`9999`):e.name.localeCompare(t.name)),i}function hf(e,t=``){let n=new Set,r=[];for(let i of[...e,t]){let e=i?.trim();if(!e)continue;let t=e.toLowerCase();n.has(t)||(n.add(t),r.push(e))}return r.sort((e,t)=>e.localeCompare(t,void 0,{sensitivity:`base`})),r}function gf(e){if(!e.canWrite)return{buttons:[],menu:[]};let t=[`scan`,`add_from_template`];return e.hasRestockList&&t.push(`push_restock`),e.phone?{buttons:[`add_item`],menu:t}:{buttons:[...t,`add_item`],menu:[]}}var _f=[{id:`dashboard`,labelKey:`nav.dashboard`,icon:`M13,3V9H21V3M13,21H21V11H13M3,21H11V15H3M3,13H11V3H3V13Z`,visible:e=>!e.pending},{id:`inventory`,labelKey:`nav.inventory`,icon:`M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L10.11,5.22L16,8.61L17.96,7.5L12,4.15M6.04,7.5L12,10.85L13.96,9.75L8.08,6.35L6.04,7.5M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z`,visible:e=>!e.pending}],ep=`dashboard`;function tp(e){return _f.filter(t=>t.visible(e))}function np(e,t){return typeof e==`string`?tp(t).find(t=>t.id===e)?.id??null:null}var rp=`ready_home`,ip={household:null,seen:[],view:null},ap=e=>e&&typeof e==`object`&&!Array.isArray(e)?{...e}:{};function op(e){let t=ap(e);return{household:typeof t.household==`string`&&t.household?t.household:null,seen:Array.isArray(t.seen)?[...new Set(t.seen.filter(e=>typeof e==`string`&&!!e))].slice(0,50):[],view:typeof t.view==`string`&&/^[a-z][a-z0-9_]{0,31}$/.test(t.view)?t.view:null}}function sp(e,t){let n=ap(e);return t.household!==void 0&&(t.household?n.household=t.household:delete n.household),t.seen===void 0?Array.isArray(n.seen)||(n.seen=[]):n.seen=t.seen.slice(0,50),t.view!==void 0&&(t.view?n.view=t.view:delete n.view),n}var cp=class{constructor(e){this._hass=e,this._loaded=null,this._queue=Promise.resolve()}async _read(){let e=this._hass();if(!e)return null;try{return{value:(await e.connection.sendMessagePromise({type:`frontend/get_user_data`,key:`ready_home`}))?.value??null}}catch{return null}}async load(){let e=await this._read();return this._loaded=e?op(e.value):{...ip},this._loaded}get current(){return this._loaded??{...ip}}save(e){let t=async()=>{let t=await this._read();if(!t)return!1;let n=sp(t.value,e),r=this._hass();if(!r)return!1;let i=JSON.stringify(n)===JSON.stringify(ap(t.value));try{return i||await r.connection.sendMessagePromise({type:`frontend/set_user_data`,key:rp,value:n}),this._loaded=op(n),!0}catch{return!1}},n=this._queue.then(t,t);return this._queue=n,n}},lp=[`expired`,`urgent`,`expiring_soon`,`low_stock`,`expiring`];function up(e,t){let n=e.replace(/^#/,``).trim();if(!n)return null;let[r=``,i=``]=n.split(`?`,2);if(!t.includes(r))return null;let a=r;if(a!==`inventory`)return{view:a};let o=new URLSearchParams(i).get(`status`);return lp.includes(o??``)?{view:a,status:o}:{view:a}}function dp(e){return e.view===`inventory`&&e.status?`#inventory?status=${e.status}`:`#${e.view}`}var fp=class{constructor(e,t,n){this._env=e,this._onChange=t,this._currentHash=n,this._path=``,this._running=!1,this._onPop=()=>{let e=this._env.location.hash;e!==this._last&&(this._last=e,this._onChange(e))},this._onHaNavigate=()=>{if(this._env.location.pathname!==this._path)return;if(this._env.location.hash)return this._onPop();let e=this._currentHash();e&&this._env.history.replaceState(this._env.history.state,``,this._url(e)),this._last=e},this._last=e.location.hash}get hash(){return this._env.location.hash}start(){this._running||(this._running=!0,this._last=this._env.location.hash,this._path=this._env.location.pathname,this._env.addEventListener(`popstate`,this._onPop),this._env.addEventListener(`hashchange`,this._onPop),this._env.addEventListener(`location-changed`,this._onHaNavigate))}stop(){this._running&&(this._running=!1,this._env.removeEventListener(`popstate`,this._onPop),this._env.removeEventListener(`hashchange`,this._onPop),this._env.removeEventListener(`location-changed`,this._onHaNavigate))}_url(e){return`${this._env.location.pathname}${this._env.location.search}${e}`}navigate(e){let t=dp(e);t===this._env.location.hash||this._env.history.pushState(this._env.history.state,``,this._url(t)),this._last=t}replace(e){let t=dp(e);t!==this._env.location.hash&&this._env.history.replaceState(this._env.history.state,``,this._url(t)),this._last=t}},pp={"status.expired":`Expired`,"status.urgent":`Urgent`,"status.expiring":`Expiring`,"status.low":`Low stock`,"nav.dashboard":`Dashboard`,"nav.inventory":`Inventory`,"nav.label":`Ready Home pages`,"nav.current":`Page: {page}`,"notifications.title":`Notifications`,"notifications.bell":`Notifications`,"notifications.bell_unread":`Notifications, {count} unread`,"notifications.scope_label":`Show notifications for`,"notifications.scope_household":`This household and Ready Home`,"notifications.scope_all":`All households`,"notifications.origin_system":`Ready Home`,"notifications.mark_read":`Mark as read`,"notifications.mark_all_read":`Mark all as read`,"notifications.dismiss":`Dismiss`,"notifications.unread":`Unread`,"notifications.empty_title":`You are all caught up`,"notifications.empty_body":`New notifications show up here.`,"notifications.severity.info":`Info`,"notifications.severity.warning":`Warning`,"notifications.severity.critical":`Critical`,"notifications.live_new_one":`1 new notification`,"notifications.live_new_other":`{count} new notifications`,"notifications.household_gone":`This household is no longer available.`,"notifications.opens_new_tab":`(opens in a new tab)`,"notifications.action.show_items":`Show items`,"notifications.action.show_readiness":`Show readiness`,"notifications.action.read_more":`Read more`,"notifications.action.open":`Open`,"notifications.type.stock_expired.title":`Expired items`,"notifications.type.stock_expired.body_one":`1 item is past its expiry date.`,"notifications.type.stock_expired.body_other":`{count} items are past their expiry date.`,"notifications.type.stock_expiring.title":`Items expiring soon`,"notifications.type.stock_expiring.body_one":`1 item expires soon.`,"notifications.type.stock_expiring.body_other":`{count} items expire soon.`,"notifications.type.stock_expiring.body_urgent_one":`1 item expires very soon.`,"notifications.type.stock_expiring.body_urgent_other":`{count} items expire soon, {urgent} of them very soon.`,"notifications.type.stock_low.title":`Low stock`,"notifications.type.stock_low.body_one":`1 item is below the quantity you want to have.`,"notifications.type.stock_low.body_other":`{count} items are below the quantity you want to have.`,"notifications.type.readiness_low.title":`Readiness is below your target`,"notifications.type.readiness_low.body_warn":`Your supplies last about {hours} hours. Your target is {duration} hours.`,"notifications.type.readiness_low.body_bad":`Water or food has run out. Your target is {duration} hours.`,"notifications.type.readiness_low.body_generic":`Open the readiness details to see what is missing.`,"notifications.type.whats_new.title":`What's new in Ready Home`,"notifications.type.migration_note.title":`A note about your data`,"notifications.type.unknown.title":`Notification`,"callout.expired":`Expired`,"callout.urgent":`Expiring urgently`,"callout.expiring_soon":`Expiring soon`,"callout.low_stock":`Low stock`,"callout.count_one":`{count} item`,"callout.count_other":`{count} items`,"callout.within_days":`within {days} days`,"callout.more":`and {count} more`,"callout.open":`{label}: {count}. Show in inventory`,"dashboard.attention_title":`Needs attention`,"dashboard.all_clear_title":`Nothing needs attention`,"dashboard.all_clear_body":`Nothing is expired, expiring soon or running low.`,"dashboard.fresh_title":`Start filling your supplies`,"dashboard.fresh_body":`Add what you have at home, scan products or open the inventory. Readiness starts at 0% and grows with what you add.`,"dashboard.empty_title":`Your inventory is empty`,"dashboard.empty_body":`Add your first items to see how well prepared your household is.`,"dashboard.empty_body_readonly":`There are no items yet. A Home Assistant administrator can add them.`,"dashboard.add_items":`Add items`,"dashboard.open_inventory":`Open inventory`,"dashboard.needs_people_body":`Readiness, water and food are unknown until the number of people is set.`,"dashboard.needs_people_link":`Set people and duration`,"dashboard.loading":`Loading…`,"filter.status_urgent":`Expiring urgently`,"filter.status_expiring_soon":`Expiring soon`,"filter.status_expiring_all":`Expiring (all)`,"inventory.actions":`Inventory actions`,"action.more":`More actions`,"action.inventory":`Inventory`,"action.scan":`Scan`,"action.add_item":`Add item`,"action.add_from_template":`Add from template`,"action.push_restock":`Push restock list`,"action.close":`Close`,"action.save":`Save`,"action.cancel":`Cancel`,"action.lookup":`Lookup`,"stat.readiness":`Readiness`,"stat.water":`Water`,"stat.food":`Food`,"stat.pet_food":`Pet food`,"stat.completeness":`Completeness`,"completeness.title":`Completeness`,"readiness.title":`Readiness`,"readiness.open":`Explain readiness`,"readiness.explain":`Readiness shows how long your household could manage on the water, food and pet food in stock, compared with your target number of days. The total is the lowest of the three. Checklist items such as first aid are not counted here; see Completeness.`,"readiness.example":`Example: with 100% water and food but no first aid kit, readiness is 100% while completeness is lower.`,"completeness.explain":`Completeness shows how many checklist items are in stock at the desired quantity and not expired. Checklist items have a desired quantity and are not food, water or pet food. See Readiness for how long your supplies last.`,"completeness.example":`Example: 4 of 5 first aid items in stock gives 80% for that category.`,"completeness.open":`Show what is missing from completeness`,"completeness.overall":`Overall`,"completeness.all_complete":`Everything is complete.`,"completeness.category_complete":`Complete`,"completeness.expired":`expired`,"completeness.stock":`{quantity} of {desired}`,"settings_help.water":`Change this under Configure → Readiness targets and Configure → Pets in the Ready Home integration.`,"settings_help.food":`Change people and calories under Configure → Readiness targets in the Ready Home integration.`,"settings_help.pet_food":`Change food per pet (grams per day) under Configure → Pets in the Ready Home integration.`,"settings_help.readiness":`Set the number of days under Configure → Readiness targets → Duration in the Ready Home integration.`,"settings_help.completeness":`Set the desired quantity per item (Edit). Set which categories count as food, water or pet food under Configure → Locations and categories.`,"settings_help.country":`Country of this household: {country}. Change it under Configure → Household in the Ready Home integration.`,"settings_help.country_other":`Other`,"settings_help.link":`Open the Ready Home integration`,"settings_help.admin_only":`Only a Home Assistant administrator can change these settings.`,"household.food_title":`Food needs`,"household.pet_food_title":`Pet food needs`,"household.water_title":`Water needs`,"household.open_water":`Show water needs of the household`,"household.water_per_day":`Water per day`,"household.open_food":`Show food needs of the household`,"household.open_pet_food":`Show pet food needs`,"household.pet":`Pet`,"household.food_per_day":`Food per day`,"household.not_configured":`No household is set up yet.`,"household.category":`Category`,"household.count":`People`,"household.per_person":`Per person per day`,"household.subtotal":`Subtotal per day`,"household.total_per_day":`Total per day`,"household.total_period":`Total for {days} days`,"household.no_people":`No people are filled in yet. Set the number of people per age group in the settings (see below).`,"household.adults":`Adults (18–69)`,"household.children":`Children (4–17)`,"household.babies_toddlers":`Babies and toddlers (0–3)`,"household.seniors":`Seniors (70+)`,"household.pets":`Pets`,"household.pet_food_period":`Pet food for {days} days`,"filter.search_placeholder":`Search inventory`,"filter.all_status":`All statuses`,"filter.all_location":`All locations`,"filter.all_category":`All categories`,"filter.all_readiness":`All readiness`,"filter.readiness_food":`Food`,"filter.readiness_water":`Water`,"filter.readiness_pet_food":`Pet food`,"filter.readiness_none":`Other`,"filter.sort":`Sort`,"filter.sort_name":`Name`,"filter.sort_expiry":`Expiry date`,"filter.sort_quantity":`Quantity`,"filter.status_label":`Status`,"filter.readiness_label":`Readiness`,"dialog.add_title":`Add item`,"dialog.edit_title":`Edit item`,"dialog.template_title":`Add from template`,"field.location":`Location`,"field.category":`Category`,"field.priority":`Priority`,"field.notes":`Notes`,"field.barcode":`Barcode`,"priority.essential":`Essential`,"priority.important":`Important`,"priority.optional":`Optional`,"companion.scan_needed":`Scanning needs the Home Assistant Companion app. Enter the barcode and tap Lookup.`,"template.skip_existing":`Items you already have are left out. Ignored items stay hidden.`,"template.items":`items`,"template.ignore":`Ignore`,"template.restore":`Restore`,"template.show_ignored":`Show ignored ({n})`,"template.hide_ignored":`Hide ignored ({n})`,"template.to_add":`{n} to add`,"template.none_missing":`Nothing missing: all items are already in your inventory.`,"template.select_all":`Select all`,"template.add_selected":`Add missing items ({n})`,"template.added_result":`Added {added}, skipped {skipped}.`,"wizard.title":`Set up your household`,"unit.piece_one":`piece`,"unit.piece_other":`pieces`,"unit.pack_one":`pack`,"unit.pack_other":`packs`,"unit.box_one":`box`,"unit.box_other":`boxes`,"unit.gram_one":`gram`,"unit.gram_other":`grams`,"unit.kilogram_one":`kilogram`,"unit.kilogram_other":`kilograms`,"unit.liter_one":`liter`,"unit.liter_other":`liters`,"unit.milliliter_one":`milliliter`,"unit.milliliter_other":`milliliters`,"wizard.skip":`Skip: start from scratch`,"wizard.continue":`Continue`,"wizard.back":`Back`,"wizard.next":`Next`,"wizard.finish":`Finish setup ({n} items)`,"wizard.step":`Step {n} of {total}`,"wizard.stepper_label":`Setup progress`,"wizard.step_people":`People`,"wizard.step_duration":`Duration`,"wizard.step_pets":`Pets`,"wizard.step_items":`Items`,"wizard.step_review":`Review`,"wizard.step_done":`done`,"wizard.step_compact":`Step {n} of {total} · {label}`,"wizard.add_context":`Based on your household: {summary}. Change this in the settings.`,"wizard.add_context_none":`No people are saved for this household yet, so 2 adults are assumed. Change this in the settings.`,"wizard.ctx_adults_one":`{n} adult`,"wizard.ctx_adults_other":`{n} adults`,"wizard.ctx_children_one":`{n} child`,"wizard.ctx_children_other":`{n} children`,"wizard.ctx_babies_toddlers_one":`{n} baby or toddler`,"wizard.ctx_babies_toddlers_other":`{n} babies or toddlers`,"wizard.ctx_seniors_one":`{n} senior`,"wizard.ctx_seniors_other":`{n} seniors`,"wizard.ctx_days_one":`{n} day`,"wizard.ctx_days_other":`{n} days`,"wizard.ctx_pets_one":`{n} pet`,"wizard.ctx_pets_other":`{n} pets`,"wizard.intro_title":`Welcome to your new household`,"wizard.intro_text":`Answer a few questions to get a starting set of supplies. You can change everything afterwards.`,"wizard.intro_skip_hint":`Or skip and start with an empty inventory. The wizard will not come back.`,"wizard.people_title":`Who lives here?`,"wizard.duration_title":`How long do you want to be prepared for?`,"wizard.duration_72":`72 hours (3 days)`,"wizard.duration_168":`1 week (168 hours)`,"wizard.duration_336":`2 weeks (336 hours)`,"wizard.duration_720":`1 month (720 hours)`,"wizard.duration_custom":`Custom`,"wizard.duration_custom_label":`Number of days`,"wizard.duration_custom_hours":`= {n} hours`,"wizard.duration_note":`A common minimum is 72 hours.`,"wizard.duration_min_verified":`Minimum recommended by the EU.`,"wizard.duration_min_common":`A common minimum is 72 hours.`,"wizard.pets_title":`Pets`,"wizard.pets_hint":`Add each pet with its food and water per day. Leave empty if you have none.`,"wizard.pet_add":`Add a pet`,"wizard.pet_remove":`Remove`,"wizard.pet_name":`Name`,"wizard.pet_type":`Type (optional)`,"wizard.pet_food":`Food per day (grams)`,"wizard.pet_water":`Water per day (litres)`,"wizard.pet_water_hint":`Often advised: about 50 ml per kg body weight per day.`,"wizard.items_title":`Minimum set`,"wizard.loading":`Working out suggestions…`,"wizard.retry":`Try again`,"wizard.existing_note":`Left out because you already have them: {n}.`,"wizard.listed_by":`Listed by:`,"wizard.no_source":`Our addition, not on public lists.`,"wizard.detail_estimate":`Quantity is an estimate. You can change it after setup by editing the item in your inventory.`,"wizard.detail_estimate_add":`Quantity is an estimate. You can change it after adding by editing the item.`,"wizard.detail_official":`Minimum recommended by the EU.`,"wizard.badge_official":`Official minimum`,"wizard.detail_toggle_item":`Where does {name} come from?`,"wizard.sources_link":`Where do these suggestions come from?`,"wizard.review_title":`Review`,"wizard.review_household":`{people} people, {days} days.`,"wizard.review_pets":`{n} pet(s).`,"wizard.review_items":`{n} items will be added with zero stock.`,"wizard.review_ignored":`{n} will be ignored and not suggested again.`,"wizard.review_footer":`Quantities without the 'Official minimum' label are our estimates; adjust them freely. Generic guidance, not medical advice.`,"wizard.review_footer_common":`Quantities are our estimates; adjust them freely. Generic guidance, not medical advice.`,"wizard.review_reminder":`Check your kit every 6 months.`,"wizard.first_saves":`Finishing saves these answers as the settings of this household.`,"wizard.error_count":`Enter whole numbers from 0 to 50.`,"wizard.error_people":`Enter at least one person.`,"wizard.error_duration":`Choose a number of days between 1 and 365.`,"wizard.error_pet_name":`Enter a name.`,"wizard.error_amount":`Enter a number, 0 or more.`,"wizard.error_unauthorized":`Only a Home Assistant administrator can do this.`,"wizard.error_invalid":`Some answers were not accepted. Go back and check them.`,"wizard.error_full":`The inventory would exceed 2000 items. Nothing was changed. Ignore some suggestions or remove items, then try again.`,"wizard.error_apply":`Could not add the items. Nothing was changed; try again.`,"wizard.error_generic":`Something went wrong: {message}`,"wizard.pending_title":`Setup is not finished`,"wizard.pending_notice":`Ask an administrator to finish setting up this household.`,"confirm.remove_title":`Remove item`,"confirm.remove_message":`Remove “{name}”?`,"action.remove":`Remove`,"toast.saved":`Saved “{name}”`,"toast.removed":`Removed “{name}”`,"toast.restock_pushed":`Restock list sent`,"switcher.label":`Household`,"switcher.option_unavailable":`{name} (not available)`},mp={"status.expired":`Verlopen`,"status.urgent":`Urgent`,"status.expiring":`Bijna verlopen`,"status.low":`Lage voorraad`,"nav.dashboard":`Dashboard`,"nav.inventory":`Voorraad`,"nav.label":`Pagina’s van Ready Home`,"nav.current":`Pagina: {page}`,"notifications.title":`Meldingen`,"notifications.bell":`Meldingen`,"notifications.bell_unread":`Meldingen, {count} ongelezen`,"notifications.scope_label":`Meldingen tonen voor`,"notifications.scope_household":`Dit huishouden en Ready Home`,"notifications.scope_all":`Alle huishoudens`,"notifications.origin_system":`Ready Home`,"notifications.mark_read":`Markeer als gelezen`,"notifications.mark_all_read":`Alles als gelezen markeren`,"notifications.dismiss":`Verbergen`,"notifications.unread":`Ongelezen`,"notifications.empty_title":`Je bent helemaal bij`,"notifications.empty_body":`Nieuwe meldingen verschijnen hier.`,"notifications.severity.info":`Info`,"notifications.severity.warning":`Waarschuwing`,"notifications.severity.critical":`Kritiek`,"notifications.live_new_one":`1 nieuwe melding`,"notifications.live_new_other":`{count} nieuwe meldingen`,"notifications.household_gone":`Dit huishouden is niet meer beschikbaar.`,"notifications.opens_new_tab":`(opent in een nieuw tabblad)`,"notifications.action.show_items":`Toon producten`,"notifications.action.show_readiness":`Toon paraatheid`,"notifications.action.read_more":`Lees meer`,"notifications.action.open":`Openen`,"notifications.type.stock_expired.title":`Verlopen producten`,"notifications.type.stock_expired.body_one":`1 product is over de houdbaarheidsdatum.`,"notifications.type.stock_expired.body_other":`{count} producten zijn over de houdbaarheidsdatum.`,"notifications.type.stock_expiring.title":`Producten die binnenkort verlopen`,"notifications.type.stock_expiring.body_one":`1 product verloopt binnenkort.`,"notifications.type.stock_expiring.body_other":`{count} producten verlopen binnenkort.`,"notifications.type.stock_expiring.body_urgent_one":`1 product verloopt zeer binnenkort.`,"notifications.type.stock_expiring.body_urgent_other":`{count} producten verlopen binnenkort, waarvan {urgent} zeer binnenkort.`,"notifications.type.stock_low.title":`Lage voorraad`,"notifications.type.stock_low.body_one":`1 product zit onder de hoeveelheid die je wilt hebben.`,"notifications.type.stock_low.body_other":`{count} producten zitten onder de hoeveelheid die je wilt hebben.`,"notifications.type.readiness_low.title":`Paraatheid is lager dan je doel`,"notifications.type.readiness_low.body_warn":`Je voorraad is genoeg voor ongeveer {hours} uur. Je doel is {duration} uur.`,"notifications.type.readiness_low.body_bad":`Water of voedsel is op. Je doel is {duration} uur.`,"notifications.type.readiness_low.body_generic":`Open de paraatheid om te zien wat er ontbreekt.`,"notifications.type.whats_new.title":`Wat is er nieuw in Ready Home`,"notifications.type.migration_note.title":`Een opmerking over je gegevens`,"notifications.type.unknown.title":`Melding`,"callout.expired":`Verlopen`,"callout.urgent":`Verloopt zeer binnenkort`,"callout.expiring_soon":`Verloopt binnenkort`,"callout.low_stock":`Lage voorraad`,"callout.count_one":`{count} product`,"callout.count_other":`{count} producten`,"callout.within_days":`binnen {days} dagen`,"callout.more":`en nog {count}`,"callout.open":`{label}: {count}. Toon in voorraad`,"dashboard.attention_title":`Aandacht nodig`,"dashboard.all_clear_title":`Er is niets dat aandacht nodig heeft`,"dashboard.all_clear_body":`Niets is verlopen, verloopt binnenkort of raakt op.`,"dashboard.fresh_title":`Begin met het vullen van je voorraad`,"dashboard.fresh_body":`Voeg toe wat je in huis hebt, scan producten of open de voorraad. Paraatheid begint op 0% en groeit mee met wat je toevoegt.`,"dashboard.empty_title":`Je voorraad is leeg`,"dashboard.empty_body":`Voeg je eerste items toe om te zien hoe goed je huishouden is voorbereid.`,"dashboard.empty_body_readonly":`Er zijn nog geen items. Een Home Assistant-beheerder kan ze toevoegen.`,"dashboard.add_items":`Items toevoegen`,"dashboard.open_inventory":`Voorraad openen`,"dashboard.needs_people_body":`Paraatheid, water en voedsel zijn onbekend zolang het aantal personen niet is ingesteld.`,"dashboard.needs_people_link":`Personen en duur instellen`,"dashboard.loading":`Laden…`,"filter.status_urgent":`Verloopt zeer binnenkort`,"filter.status_expiring_soon":`Verloopt binnenkort`,"filter.status_expiring_all":`Bijna verlopen (alles)`,"inventory.actions":`Acties voor de voorraad`,"action.more":`Meer acties`,"action.inventory":`Voorraad`,"action.scan":`Scannen`,"action.add_item":`Item toevoegen`,"action.add_from_template":`Uit sjabloon`,"action.push_restock":`Aanvullijst sturen`,"action.close":`Sluiten`,"action.save":`Opslaan`,"action.cancel":`Annuleren`,"action.lookup":`Opzoeken`,"stat.readiness":`Paraatheid`,"stat.water":`Water`,"stat.food":`Voedsel`,"stat.pet_food":`Huisdiervoer`,"stat.completeness":`Compleetheid`,"completeness.title":`Compleetheid`,"readiness.title":`Paraatheid`,"readiness.open":`Uitleg over paraatheid`,"readiness.explain":`Paraatheid laat zien hoe lang je huishouden toekan met het water, voedsel en huisdiervoer dat je op voorraad hebt, vergeleken met je doel in dagen. Het totaal is het laagste van de drie. Checklist-items zoals EHBO tellen hier niet mee; zie Compleetheid.`,"readiness.example":`Voorbeeld: met 100% water en voedsel maar zonder EHBO-set is de paraatheid 100% en de compleetheid lager.`,"completeness.explain":`Compleetheid laat zien hoeveel checklist-items op voorraad zijn in de gewenste hoeveelheid en niet verlopen zijn. Checklist-items hebben een gewenste hoeveelheid en zijn geen voedsel, water of huisdiervoer. Bij Paraatheid zie je hoe lang je voorraad meegaat.`,"completeness.example":`Voorbeeld: 4 van de 5 EHBO-items op voorraad geeft 80% voor die categorie.`,"completeness.open":`Toon wat er ontbreekt voor compleetheid`,"completeness.overall":`Totaal`,"completeness.all_complete":`Alles is compleet.`,"completeness.category_complete":`Compleet`,"completeness.expired":`verlopen`,"completeness.stock":`{quantity} van {desired}`,"settings_help.water":`Wijzig dit via Configureren → Paraatheidsdoelen en Configureren → Huisdieren in de Ready Home-integratie.`,"settings_help.food":`Wijzig personen en calorieën via Configureren → Paraatheidsdoelen in de Ready Home-integratie.`,"settings_help.pet_food":`Wijzig voer per huisdier (gram per dag) via Configureren → Huisdieren in de Ready Home-integratie.`,"settings_help.readiness":`Stel het aantal dagen in via Configureren → Paraatheidsdoelen → Duur in de Ready Home-integratie.`,"settings_help.completeness":`Stel de gewenste hoeveelheid per item in (Bewerken). Welke categorieën als voedsel, water of huisdiervoer tellen, stel je in via Configureren → Locaties en categorieën.`,"settings_help.country":`Land van dit huishouden: {country}. Wijzig het via Configureren → Huishouden in de Ready Home-integratie.`,"settings_help.country_other":`Anders`,"settings_help.link":`Open de Ready Home-integratie`,"settings_help.admin_only":`Alleen een Home Assistant-beheerder kan deze instellingen wijzigen.`,"household.food_title":`Voedselbehoefte`,"household.pet_food_title":`Huisdiervoerbehoefte`,"household.water_title":`Waterbehoefte`,"household.open_water":`Toon de waterbehoefte van het huishouden`,"household.water_per_day":`Water per dag`,"household.open_food":`Toon de voedselbehoefte van het huishouden`,"household.open_pet_food":`Toon de huisdiervoerbehoefte`,"household.pet":`Huisdier`,"household.food_per_day":`Voer per dag`,"household.not_configured":`Er is nog geen huishouden ingesteld.`,"household.category":`Categorie`,"household.count":`Personen`,"household.per_person":`Per persoon per dag`,"household.subtotal":`Subtotaal per dag`,"household.total_per_day":`Totaal per dag`,"household.total_period":`Totaal voor {days} dagen`,"household.no_people":`Er zijn nog geen personen ingevuld. Stel het aantal personen per leeftijdsgroep in bij de instellingen (zie hieronder).`,"household.adults":`Volwassenen (18–69)`,"household.children":`Kinderen (4–17)`,"household.babies_toddlers":`Baby’s en peuters (0–3)`,"household.seniors":`Ouderen (70+)`,"household.pets":`Huisdieren`,"household.pet_food_period":`Huisdiervoer voor {days} dagen`,"filter.search_placeholder":`Zoek in voorraad`,"filter.all_status":`Alle statussen`,"filter.all_location":`Alle locaties`,"filter.all_category":`Alle categorieën`,"filter.all_readiness":`Alle paraatheid`,"filter.readiness_food":`Voedsel`,"filter.readiness_water":`Water`,"filter.readiness_pet_food":`Huisdiervoer`,"filter.readiness_none":`Overig`,"filter.sort":`Sorteren`,"filter.sort_name":`Naam`,"filter.sort_expiry":`Vervaldatum`,"filter.sort_quantity":`Aantal`,"filter.status_label":`Status`,"filter.readiness_label":`Paraatheid`,"dialog.add_title":`Item toevoegen`,"dialog.edit_title":`Item bewerken`,"dialog.template_title":`Uit sjabloon toevoegen`,"field.location":`Locatie`,"field.category":`Categorie`,"field.priority":`Prioriteit`,"field.notes":`Notities`,"field.barcode":`Barcode`,"priority.essential":`Essentieel`,"priority.important":`Belangrijk`,"priority.optional":`Optioneel`,"companion.scan_needed":`Scannen vereist de Home Assistant Companion-app. Voer de barcode in en tik op Opzoeken.`,"template.skip_existing":`Items die je al hebt blijven weg. Genegeerde items blijven verborgen.`,"template.items":`items`,"template.ignore":`Negeren`,"template.restore":`Herstellen`,"template.show_ignored":`Genegeerd tonen ({n})`,"template.hide_ignored":`Genegeerd verbergen ({n})`,"template.to_add":`{n} toe te voegen`,"template.none_missing":`Niets ontbreekt: alle items staan al in je inventaris.`,"template.select_all":`Alles selecteren`,"template.add_selected":`Ontbrekende items toevoegen ({n})`,"template.added_result":`{added} toegevoegd, {skipped} overgeslagen.`,"wizard.title":`Stel je huishouden in`,"unit.piece_one":`stuk`,"unit.piece_other":`stuks`,"unit.pack_one":`pak`,"unit.pack_other":`pakken`,"unit.box_one":`doos`,"unit.box_other":`dozen`,"unit.gram_one":`gram`,"unit.gram_other":`gram`,"unit.kilogram_one":`kilo`,"unit.kilogram_other":`kilo`,"unit.liter_one":`liter`,"unit.liter_other":`liter`,"unit.milliliter_one":`milliliter`,"unit.milliliter_other":`milliliter`,"wizard.skip":`Overslaan: begin met een lege lijst`,"wizard.continue":`Doorgaan`,"wizard.back":`Terug`,"wizard.next":`Volgende`,"wizard.finish":`Instellen afronden ({n} items)`,"wizard.step":`Stap {n} van {total}`,"wizard.stepper_label":`Voortgang`,"wizard.step_people":`Personen`,"wizard.step_duration":`Duur`,"wizard.step_pets":`Huisdieren`,"wizard.step_items":`Voorraad`,"wizard.step_review":`Controle`,"wizard.step_done":`klaar`,"wizard.step_compact":`Stap {n} van {total} · {label}`,"wizard.add_context":`Gebaseerd op je huishouden: {summary}. Pas dit aan in de instellingen.`,"wizard.add_context_none":`Er zijn nog geen personen opgeslagen voor dit huishouden, dus we gaan uit van 2 volwassenen. Pas dit aan in de instellingen.`,"wizard.ctx_adults_one":`{n} volwassene`,"wizard.ctx_adults_other":`{n} volwassenen`,"wizard.ctx_children_one":`{n} kind`,"wizard.ctx_children_other":`{n} kinderen`,"wizard.ctx_babies_toddlers_one":`{n} baby of peuter`,"wizard.ctx_babies_toddlers_other":`{n} baby’s of peuters`,"wizard.ctx_seniors_one":`{n} oudere`,"wizard.ctx_seniors_other":`{n} ouderen`,"wizard.ctx_days_one":`{n} dag`,"wizard.ctx_days_other":`{n} dagen`,"wizard.ctx_pets_one":`{n} huisdier`,"wizard.ctx_pets_other":`{n} huisdieren`,"wizard.intro_title":`Welkom bij je nieuwe huishouden`,"wizard.intro_text":`Beantwoord een paar vragen en krijg een startset voorraad. Daarna kun je alles aanpassen.`,"wizard.intro_skip_hint":`Of sla over en begin met een lege inventaris. De wizard komt dan niet terug.`,"wizard.people_title":`Wie wonen hier?`,"wizard.duration_title":`Hoe lang wil je voorbereid zijn?`,"wizard.duration_72":`72 uur (3 dagen)`,"wizard.duration_168":`1 week (168 uur)`,"wizard.duration_336":`2 weken (336 uur)`,"wizard.duration_720":`1 maand (720 uur)`,"wizard.duration_custom":`Eigen keuze`,"wizard.duration_custom_label":`Aantal dagen`,"wizard.duration_custom_hours":`= {n} uur`,"wizard.duration_note":`Een gangbaar minimum is 72 uur.`,"wizard.duration_min_verified":`Minimaal aanbevolen door de EU.`,"wizard.duration_min_common":`Een gangbaar minimum is 72 uur.`,"wizard.pets_title":`Huisdieren`,"wizard.pets_hint":`Voeg elk huisdier toe met voer en water per dag. Laat leeg als je geen huisdieren hebt.`,"wizard.pet_add":`Huisdier toevoegen`,"wizard.pet_remove":`Verwijderen`,"wizard.pet_name":`Naam`,"wizard.pet_type":`Soort (optioneel)`,"wizard.pet_food":`Voer per dag (gram)`,"wizard.pet_water":`Water per dag (liter)`,"wizard.pet_water_hint":`Vaak geadviseerd: ongeveer 50 ml per kg lichaamsgewicht per dag.`,"wizard.items_title":`Minimale set`,"wizard.loading":`Suggesties worden berekend…`,"wizard.retry":`Opnieuw proberen`,"wizard.existing_note":`Weggelaten omdat je ze al hebt: {n}.`,"wizard.listed_by":`Genoemd door:`,"wizard.no_source":`Onze aanvulling, staat niet op openbare lijsten.`,"wizard.detail_estimate":`De hoeveelheid is een schatting. Je kunt die na de installatie aanpassen door het item in je voorraad te bewerken.`,"wizard.detail_estimate_add":`De hoeveelheid is een schatting. Je kunt die na het toevoegen aanpassen door het item te bewerken.`,"wizard.detail_official":`Minimaal aanbevolen door de EU.`,"wizard.badge_official":`Officieel minimum`,"wizard.detail_toggle_item":`Waar komt {name} vandaan?`,"wizard.sources_link":`Waar komen deze suggesties vandaan?`,"wizard.review_title":`Controleren`,"wizard.review_household":`{people} personen, {days} dagen.`,"wizard.review_pets":`{n} huisdier(en).`,"wizard.review_items":`{n} items worden toegevoegd met voorraad 0.`,"wizard.review_ignored":`{n} worden genegeerd en niet meer voorgesteld.`,"wizard.review_footer":`Hoeveelheden zonder het label 'Officieel minimum' zijn onze schattingen; pas ze gerust aan. Algemeen advies, geen medisch advies.`,"wizard.review_footer_common":`Hoeveelheden zijn onze schattingen; pas ze gerust aan. Algemeen advies, geen medisch advies.`,"wizard.review_reminder":`Controleer je pakket elke 6 maanden.`,"wizard.first_saves":`Bij afronden worden deze antwoorden de instellingen van dit huishouden.`,"wizard.error_count":`Vul hele getallen van 0 tot 50 in.`,"wizard.error_people":`Vul minstens één persoon in.`,"wizard.error_duration":`Kies een aantal dagen tussen 1 en 365.`,"wizard.error_pet_name":`Vul een naam in.`,"wizard.error_amount":`Vul een getal in, 0 of meer.`,"wizard.error_unauthorized":`Alleen een Home Assistant-beheerder kan dit doen.`,"wizard.error_invalid":`Een aantal antwoorden is niet geaccepteerd. Ga terug en controleer ze.`,"wizard.error_full":`De inventaris zou meer dan 2000 items bevatten. Er is niets gewijzigd. Negeer suggesties of verwijder items en probeer het opnieuw.`,"wizard.error_apply":`De items konden niet worden toegevoegd. Er is niets gewijzigd; probeer het opnieuw.`,"wizard.error_generic":`Er ging iets mis: {message}`,"wizard.pending_title":`Instellen is nog niet afgerond`,"wizard.pending_notice":`Vraag een beheerder om dit huishouden verder in te stellen.`,"confirm.remove_title":`Item verwijderen`,"confirm.remove_message":`“{name}” verwijderen?`,"action.remove":`Verwijderen`,"toast.saved":`“{name}” opgeslagen`,"toast.removed":`“{name}” verwijderd`,"toast.restock_pushed":`Bijbestellijst verstuurd`,"switcher.label":`Huishouden`,"switcher.option_unavailable":`{name} (niet beschikbaar)`};function hp(e){return oa({en:pp,nl:mp},{language:()=>{let t=e();return t?.locale?.language||t?.language||`en`}})}function gp(e,t){let n=`status.${t}`,r=e(n);return r===n?t:r}var _p={string:e=>typeof e==`string`?e:void 0,boolean:e=>typeof e==`boolean`?e:void 0,number:e=>typeof e==`number`&&Number.isFinite(e)?e:void 0,oneOf:e=>t=>typeof t==`string`&&e.includes(t)?t:void 0,stringArray:e=>Array.isArray(e)&&e.every(e=>typeof e==`string`)?e:void 0};function em(e,t){try{let n=JSON.parse(e.getItem(t)??`{}`);return n&&typeof n==`object`&&!Array.isArray(n)?n:{}}catch{return{}}}var tm=[`name`,`expiry`,`quantity`],nm={search:``,filterStatus:[],filterLocation:``,filterCategory:``,filterReadiness:``,sort:`name`},rm=`ready_home.panel.view`,im=function(e){let t=e.storage??globalThis.localStorage,{storageKey:n,defaults:r,schema:i}=e,a=e=>{try{Object.keys(e).length?t.setItem(n,JSON.stringify(e)):t.removeItem(n)}catch{}};return{load(e){let a=em(t,n)[e],o=a&&typeof a==`object`?a:{},s={...r};for(let e of Object.keys(i)){let t=i[e](o[e]);t!==void 0&&(s[e]=t)}return s},save(e,r){let o=em(t,n),s={};for(let e of Object.keys(i))s[e]=r[e];o[e]=s,a(o)},clear(e){let r=em(t,n);delete r[e],a(r)}}}({storageKey:rm,defaults:nm,schema:{search:_p.string,filterStatus:function(e){return typeof e==`string`?e&&e!==`all`?[e]:[]:_p.stringArray(e)},filterLocation:_p.string,filterCategory:_p.string,filterReadiness:_p.string,sort:_p.oneOf(tm)}}),am=`default`;function om(e){try{let t=localStorage.getItem(rm);if(!t)return;let n=JSON.parse(t);if(!n||typeof n!=`object`||Array.isArray(n)||!(`default`in n)||e==="default")return;e in n||(n[e]=n[am]),delete n[am],localStorage.setItem(rm,JSON.stringify(n))}catch{}}function sm(e,t){return e==null||Number.isNaN(Number(e))?``:Number(e)<=0?`bad`:Number(e)<Number(t)?`warn`:`ok`}var cm=()=>g`<span class="modal-focus" tabindex="-1" autofocus aria-hidden="true"></span>`;function lm(e){return g`
    <hpu-modal
      class="explain-dialog"
      open
      heading=${e._t(`readiness.title`)}
      @hpu-close=${e._closeReadiness}
    >
      ${cm()}
      <p>${e._t(`readiness.explain`)}</p>
      <p class="field-hint">${e._t(`readiness.example`)}</p>
      ${od(e,`readiness`)}
    </hpu-modal>
  `}function um(e){let t=e._snapshot?.completeness,n=Object.entries(t?.categories??{}),r=e._completenessPercent(),i=e._t(`completeness.title`),a=n.every(([,e])=>e.missing.length===0);return g`
    <hpu-modal
      class="completeness-dialog"
      open
      heading=${i}
      @hpu-close=${e._closeCompleteness}
    >
        ${cm()}
        <p>${e._t(`completeness.explain`)}</p>
        <p class="field-hint">${e._t(`completeness.example`)}</p>
        ${od(e,`completeness`)}
        <div class="completeness-overall">
          ${e._t(`completeness.overall`)}:
          <strong>${e._pct(r)}</strong>
        </div>
        ${a?g`<p class="completeness-all">
              ${e._t(`completeness.all_complete`)}
            </p>`:v}
        ${n.map(([t,n])=>g`
            <hpu-section class="completeness-category" heading=${t} compact>
              <hpu-badge
                slot="actions"
                tone=${n.missing.length===0?`success`:`gray`}
              >
                ${n.complete}/${n.total} · ${e._pct(n.percent)}
                ${n.missing.length===0?g`<span
                      class="completeness-check"
                      title=${e._t(`completeness.category_complete`)}
                      aria-label=${e._t(`completeness.category_complete`)}
                      >✓</span
                    >`:v}
              </hpu-badge>
              ${n.missing.length>0?g`<hpu-list class="completeness-missing">
                    ${n.missing.map(t=>g`
                        <hpu-list-item
                          primary=${t.name}
                          secondary=${t.expired?e._t(`completeness.expired`):e._t(`completeness.stock`,{quantity:t.quantity,desired:t.desired_quantity})}
                          secondary-tone=${t.expired?`danger`:v}
                        ></hpu-list-item>
                      `)}
                  </hpu-list>`:v}
            </hpu-section>
          `)}
    </hpu-modal>
  `}var dm=[{id:`expired`,tone:`danger`,icon:`M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z`,bucket:`expired`},{id:`urgent`,tone:`warning`,icon:`M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z`,bucket:`within_urgent`},{id:`expiring_soon`,tone:`info`,icon:`M11 7V13L16.2 16.1L17 14.9L12.5 12.2V7H11M20 12V18H22V12H20M20 20V22H22V20H20M18 20C16.3 21.3 14.3 22 12 22C6.5 22 2 17.5 2 12S6.5 2 12 2C16.8 2 20.9 5.4 21.8 10H19.7C18.8 6.6 15.7 4 12 4C7.6 4 4 7.6 4 12S7.6 20 12 20C14.4 20 16.5 18.9 18 17.3V20Z`,bucket:`within_expiring`},{id:`low_stock`,tone:`info`,icon:`M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z`,bucket:`low_stock`}];function fm(e){return(e??[]).some(e=>Number(e.quantity)>0)}function pm(e){let t=e?.buckets;if(!t)return[];let n=fm(e?.items),r=[];for(let e of dm){if(e.id===`low_stock`&&!n)continue;let i=t[e.bucket]??[];i.length&&r.push({id:e.id,status:e.id,tone:e.tone,icon:e.icon,count:i.length,names:i.slice(0,3).map(e=>e.name)})}return r}function mm(e){let{snapshot:t}=e;if(e.pending)return{kind:`pending`,callouts:[],needsPeople:!1};if(!t)return{kind:`loading`,callouts:[],needsPeople:!1};let n=t.assessment?.needs_people_count===!0,r=pm(t),i=t.items??[];return i.length?!fm(i)&&!r.length?{kind:`fresh_no_stock`,callouts:r,needsPeople:n}:r.length?{kind:`attention`,callouts:r,needsPeople:n}:{kind:t.buckets?`all_clear`:`attention`,callouts:r,needsPeople:n}:{kind:`empty_inventory`,callouts:r,needsPeople:n}}var hm=[{key:`nl-government`,names:{en:`Denk Vooruit / Rijksoverheid`},country:`NL`,ids:[`S1`,`S2`,`S3`]},{key:`red-cross-nl`,names:{en:`Red Cross`,nl:`Rode Kruis`},country:`NL`,ids:[`S4`]},{key:`ifaw`,names:{en:`IFAW`},country:`NL`,ids:[`S8`]},{key:`eu-commission`,names:{en:`European Commission`,nl:`Europese Commissie`},country:`EU`,ids:[`S11`]},{key:`no-dsb`,names:{en:`DSB`},country:`NO`,ids:[`S13`]},{key:`se-mcf`,names:{en:`MCF`},country:`SE`,ids:[`S12`]},{key:`us-ready-gov`,names:{en:`ready.gov`},country:`US`,ids:[`S9`]}],gm=new Map(hm.flatMap((e,t)=>e.ids.map(e=>[e,t])));function _m(e,t=`en`){let n=new Set;for(let t of e){let e=gm.get(t);e!==void 0&&n.add(e)}return[...n].sort((e,t)=>e-t).map(e=>function(e,t){return`${(t.toLowerCase().startsWith(`nl`)?e.names.nl:void 0)??e.names.en} (${e.country})`}(hm[e],t))}function eh(e,t=`en`){return _m(e,t).join(`, `)}var th=[`adults`,`children`,`babies_toddlers`,`seniors`],nh=8760,rh=24,ih=`custom`;function ah(){return{counts:{adults:`2`,children:`0`,babies_toddlers:`0`,seniors:`0`},durationChoice:`72`,customDuration:``,pets:[]}}function oh(e){let t={adults:0,children:0,babies_toddlers:0,seniors:0},n=new Map((e?.age_categories??[]).map(e=>[e.key,e.count])),r=0;for(let e of th){let i=Number(n.get(e)??0),a=Number.isFinite(i)?Math.min(50,Math.max(0,Math.floor(i))):0;t[e]=a,r+=a}let i=!1;if(r<1){let n=Math.floor(Number(e?.number_of_people??0));n>=1?t.adults=Math.min(50,n):(t.adults=2,i=!0)}let a=Number(e?.duration_hours),o=Number.isFinite(a)?Math.min(nh,Math.max(rh,Math.round(a))):72,s=(e?.pets??[]).map(e=>({name:(e.name||`Pet`).slice(0,100),type:(e.type??``).slice(0,100),food_grams_per_day:sh(e.food_grams_per_day),water_liters_per_day:sh(e.water_liters_per_day)}));return{answers:{counts:{...t},duration_hours:o,pets:s},context:{counts:t,assumed:i,days:Math.round(o/24*10)/10,pets:s.length}}}function sh(e){let t=Number(e);return Number.isFinite(t)&&t>=0&&t<=1e6?t:0}var ch=/^\d+$/;function lh(e){let t=e.trim();return ch.test(t)?Number(t):null}function uh(e){let t=e.trim().replace(`,`,`.`);if(!/^\d+(\.\d+)?$/.test(t)&&!/^\.\d+$/.test(t))return null;let n=Number(t);return Number.isFinite(n)?n:null}function dh(e){let t=0;for(let n of th){let r=lh(e.counts[n]);if(r===null||r>50)return`wizard.error_count`;t+=r}return t<1?`wizard.error_people`:null}function fh(e){if(e.durationChoice!==`custom`)return lh(e.durationChoice);let t=lh(e.customDuration);return t!==null&&t>=1&&t<=365?t*24:null}function ph(e){return fh(e)===null?`wizard.error_duration`:null}function mh(e){return e.pets.map(e=>({...e.name.trim()?{}:{name:`wizard.error_pet_name`},...uh(e.food)===null?{food:`wizard.error_amount`}:{},...uh(e.water)===null?{water:`wizard.error_amount`}:{}}))}function hh(e){let t={};for(let n of th)t[n]=lh(e.counts[n])??0;return{counts:t,duration_hours:fh(e)??72,pets:e.pets.map(e=>({name:e.name.trim(),type:e.type.trim(),food_grams_per_day:uh(e.food)??0,water_liters_per_day:uh(e.water)??0}))}}var gh=(e,t)=>`${e}/${t}`,_h=()=>({unchecked:new Set,ignoredNow:new Set,restored:new Set});function eg(e,t,n){let r=gh(e,t.key);return t.exists?`exists`:t.ignored&&!n.restored.has(r)?`ignored`:n.ignoredNow.has(r)?`ignored_now`:n.unchecked.has(r)?`unchecked`:`selected`}function tg(e,t){let n={},r={},i=0,a=0,o=0;for(let s of e.templates)for(let e of s.items){let c=eg(s.id,e,t);c===`selected`?((n[s.id]??=[]).push(e.key),i++):c===`ignored_now`?((r[s.id]??=[]).push(e.key),a++):c===`exists`&&o++}return{selected:n,ignored:r,selectedCount:i,ignoredCount:a,existingCount:o}}function ng(e,t,n){return t.filter(t=>{let r=eg(e,t,n);return r===`selected`||r===`unchecked`}).map(t=>gh(e,t.key))}function rg(e,t,n){if(!e||!t)return``;let r=e.texts?.[t];return r?(n.toLowerCase().startsWith(`nl`)?r.nl:void 0)??r.en??``:``}var ig=`https://github.com/tempi-marathon/ha-ready-home/blob/main/docs/09-preparedness-sources.md`;function ag(e){if(typeof e==`object`&&e){let t=e.code;if(typeof t==`string`)return t}}function og(e){switch(e){case`unauthorized`:return`wizard.error_unauthorized`;case`invalid_format`:return`wizard.error_invalid`;case`inventory_full`:return`wizard.error_full`;case`apply_failed`:return`wizard.error_apply`;default:return`wizard.error_generic`}}function sg(e){return e?.guidance?.verified===!0}function cg(e,t){return t&&e.basis===`official`}function lg(e){if(e.durationChoice!==`custom`)return null;let t=lh(e.customDuration);return t!==null&&t>=1&&t<=365?t*24:null}function ug(e,t,n){let r=eh(e.sources,n.language),i=[r?`${n.listedBy} ${r}`:n.noSource];return i.push(cg(e,t)?n.official:n.estimate),n.hint&&i.push(n.hint),i}var dg=[`piece`,`pack`,`box`,`gram`,`kilogram`,`liter`,`milliliter`];function fg(e,t){return new Intl.PluralRules(t).select(e)===`one`?`one`:`other`}function pg(e,t,n){return dg.includes(e)?`unit.${e}_${fg(t,n)}`:null}var mg={critical:3,warning:2,info:1},hg=e=>e===`critical`||e===`warning`||e===`info`?e:`info`;function gg(e){let t=e?.notifications;if(!Array.isArray(t))return null;let n=[];for(let e of t){let t=e;t&&typeof t.id==`string`&&typeof t.type==`string`&&n.push({id:t.id,type:t.type,kind:typeof t.kind==`string`?t.kind:void 0,source:typeof t.source==`string`?t.source:void 0,severity:hg(t.severity),config_entry_id:typeof t.config_entry_id==`string`?t.config_entry_id:null,household:typeof t.household==`string`?t.household:null,created_at:typeof t.created_at==`string`?t.created_at:void 0,updated_at:typeof t.updated_at==`string`?t.updated_at:void 0,rev:typeof t.rev==`number`?t.rev:void 0,params:t.params&&typeof t.params==`object`?t.params:{},actions:Array.isArray(t.actions)?t.actions.filter(e=>!!e&&typeof e==`object`&&typeof e.kind==`string`):[],texts:t.texts&&typeof t.texts==`object`?t.texts:null,read:t.read===!0,dismissed:t.dismissed===!0})}let r=e.unread_count,i=e.supported_action_kinds;return{notifications:n,unread_count:typeof r==`number`?r:n.filter(_g).length,supported_action_kinds:Array.isArray(i)?i.filter(e=>typeof e==`string`):[]}}var _g=e=>!e.read&&!e.dismissed;function e_(e,t,n){return e.filter(e=>!e.dismissed&&(t===`all`||e.config_entry_id===null||e.config_entry_id===n))}function t_(e){let t=e=>Date.parse(e.updated_at??e.created_at??``)||0;return[...e].sort((e,n)=>mg[hg(n.severity)]-mg[hg(e.severity)]||t(n)-t(e))}var n_=e=>e.filter(_g).length,r_=(e,t)=>t_(e_(e,`household`,t).filter(e=>e.severity===`critical`&&_g(e)));function i_(e){if(typeof e!=`string`)return null;let t=e.trim();return t&&(/^https:\/\/[^\s/]+/i.test(t)||t.startsWith(`/`)&&!t.startsWith(`//`)&&!t.includes(`\\`))?t:null}var a_=[`expired`,`urgent`,`expiring_soon`,`low_stock`,`expiring`],o_=[`readiness`,`completeness`],s_={open_inventory:`notifications.action.show_items`,open_dialog:`notifications.action.show_readiness`,open_link:`notifications.action.read_more`};function c_(e){let t=[];return e.slice(0,3).forEach((e,n)=>{let r=typeof e.id==`string`&&e.id?e.id:`a${n}`,i=typeof e.label_key==`string`&&e.label_key?e.label_key:``;if(e.kind===`open_inventory`&&a_.includes(e.status??``))t.push({kind:`open_inventory`,status:e.status,labelKey:i||s_.open_inventory,id:r});else if(e.kind===`open_dialog`&&o_.includes(e.dialog??``))t.push({kind:`open_dialog`,dialog:e.dialog,labelKey:i||s_.open_dialog,id:r});else if(e.kind===`open_link`){let n=i_(e.href);n&&t.push({kind:`open_link`,href:n,labelKey:i||s_.open_link,id:r})}}),t}var l_=e=>typeof e==`number`&&Number.isFinite(e)?e:null,u_=e=>String(Math.round(e));function d_(e,t,n,r){let i=n.toLowerCase().split(`-`)[0]??`en`,a=e.texts;if(a){let e=a.title?.[i]||a.title?.en||``,n=a.body?.[i]??a.body?.en??[];if(e||n.length)return{title:e||t(`notifications.type.whats_new.title`),lines:n.filter(e=>typeof e==`string`&&e)}}let o=e.params??{},s=l_(o.count),c=e=>s===null?[]:[t(`notifications.type.${e}.body_${r(s)}`,{count:s})];switch(e.type){case`stock_expired`:return{title:t(`notifications.type.stock_expired.title`),lines:c(`stock_expired`)};case`stock_expiring`:{let e=l_(o.urgent_count);return s!==null&&e!==null&&e>0?{title:t(`notifications.type.stock_expiring.title`),lines:[t(`notifications.type.stock_expiring.body_urgent_${r(s)}`,{count:s,urgent:e})]}:{title:t(`notifications.type.stock_expiring.title`),lines:c(`stock_expiring`)}}case`stock_low`:return{title:t(`notifications.type.stock_low.title`),lines:c(`stock_low`)};case`readiness_low`:{let e=l_(o.duration_hours),n=l_(o.supply_hours),r=t(`notifications.type.readiness_low.body_generic`);return e!==null&&(o.tone===`bad`?r=t(`notifications.type.readiness_low.body_bad`,{duration:u_(e)}):n!==null&&(r=t(`notifications.type.readiness_low.body_warn`,{hours:u_(n),duration:u_(e)}))),{title:t(`notifications.type.readiness_low.title`),lines:[r]}}case`whats_new`:return{title:t(`notifications.type.whats_new.title`),lines:[]};case`migration_note`:return{title:t(`notifications.type.migration_note.title`),lines:[]};default:return{title:t(`notifications.type.unknown.title`),lines:[]}}}var f_=e=>new Set(e.filter(_g).map(e=>`${e.id}#${e.rev??0}`));function p_(e,t,n){let r=Date.parse(e??``);if(!Number.isFinite(r))return``;let i=Math.round((r-t)/1e3),a=[[`day`,86400],[`hour`,3600],[`minute`,60]];try{let e=new Intl.RelativeTimeFormat(n||`en`,{numeric:`auto`});for(let[t,n]of a)if(Math.abs(i)>=n)return e.format(Math.round(i/n),t);return e.format(0,`minute`)}catch{return``}}var m_={critical:`danger`,warning:`warning`,info:`info`};function h_(e){if(e._notifSupported!==!0)return v;let t=e._bellCount(),n=t>0?e._t(`notifications.bell_unread`,{count:t}):e._t(`notifications.bell`);return g`
    <button
      type="button"
      class="bell"
      data-notifications-bell
      aria-haspopup="dialog"
      aria-expanded=${e._centerOpen?`true`:`false`}
      aria-label=${n}
      @click=${e._openNotifications}
    >
      <hpu-icon class="bell-icon" .path=${sr}></hpu-icon>
      ${t>0?g`<span class="bell-badge" data-bell-count aria-hidden="true">${t>0?t>99?`99+`:String(Math.floor(t)):``}</span>`:v}
    </button>
    <span class="sr-only" role="status" aria-live="polite" data-notifications-live>${e._liveMessage}</span>
  `}function g_(e,t){let n=e.hass?.locale?.language||e.hass?.language||`en`;return d_(t,(t,n)=>e._t(t,n),n,e=>fg(e,n))}function __(e,t){return e._t(`notifications.severity.${t}`)}function e1(e,t,n){let r=e._t(n.labelKey),i=r===n.labelKey?e._t(`notifications.action.open`):r;return n.kind===`open_link`?g`<a
      class="nc-btn nc-action"
      data-action=${n.kind}
      href=${n.href}
      target="_blank"
      rel="noopener noreferrer"
      @click=${()=>e._markNotificationRead(t)}
      >${i}<span class="sr-only"> ${e._t(`notifications.opens_new_tab`)}</span></a
    >`:g`<button
    type="button"
    class="nc-btn nc-action"
    data-action=${n.kind}
    @click=${()=>e._runNotificationAction(t,n)}
  >
    ${i}
  </button>`}function t1(e,t,n,r){let i=hg(t.severity),a=g_(e,t),o=_g(t),s=p_(t.updated_at??t.created_at,r,e.hass?.locale?.language||e.hass?.language||`en`),c=c_(t.actions);return g`
    <li
      class="nc-item"
      data-notification=${t.id}
      data-type=${t.type}
      data-severity=${i}
      data-unread=${o?`true`:`false`}
    >
      <hpu-callout
        class="nc-callout"
        tone=${m_[i]}
        heading=${a.title}
        heading-level="3"
        ?muted=${!o}
        accent
        live=${A(function(e,t){return e._centerBaseline?.has(t.id)===!1?void 0:`none`}(e,t))}
      >
        <div slot="meta" class="nc-head">
          <span class="nc-severity">${__(e,i)}</span>
          ${function(e,t,n){return t.config_entry_id===null?g`<span class="nc-origin" data-origin="system">${e._t(`notifications.origin_system`)}</span>`:n&&t.household?g`<span class="nc-household" data-origin="household">${t.household}</span>`:v}(e,t,n)}
          ${s?g`<span class="nc-time">${s}</span>`:v}
          ${o?g`<hpu-badge class="nc-unread" data-unread-mark tone=${m_[i]}>${e._t(`notifications.unread`)}</hpu-badge>`:v}
        </div>
        ${a.lines.map(e=>g`<p class="nc-line">${e}</p>`)}
        <div slot="actions" class="nc-actions">
          ${c.map(n=>e1(e,t,n))}
          ${o?g`<button type="button" class="nc-btn" data-action="mark_read" @click=${()=>e._markNotificationRead(t)}>
                ${e._t(`notifications.mark_read`)}
              </button>`:v}
          <button type="button" class="nc-btn nc-dismiss" data-action="dismiss" @click=${()=>e._dismissNotification(t)}>
            ${e._t(`notifications.dismiss`)}
          </button>
        </div>
      </hpu-callout>
    </li>
  `}function n1(e){let t=e._notifScope,n=t_(e_(e._notifications,t,e._activeId)),r=n_(n),i=e._households.length>=2,a=Date.now(),o=(n,r)=>g`
    <button
      type="button"
      class="nc-scope-btn"
      data-scope=${n}
      aria-pressed=${t===n?`true`:`false`}
      @click=${()=>e._setNotifScope(n)}
    >
      ${r}
    </button>
  `;return g`
    <hpu-modal
      class="notification-center"
      open
      fullscreen-mobile
      heading=${e._t(`notifications.title`)}
      @hpu-close=${e._closeNotifications}
    >
      ${cm()}
      <div class="nc-toolbar">
        ${i?g`<div class="nc-scope" role="group" aria-label=${e._t(`notifications.scope_label`)}>
              ${o(`household`,e._t(`notifications.scope_household`))}
              ${o(`all`,e._t(`notifications.scope_all`))}
            </div>`:v}
        <button
          type="button"
          class="nc-btn nc-mark-all"
          data-action="mark_all_read"
          ?disabled=${r===0}
          @click=${e._markAllNotificationsRead}
        >
          <hpu-icon .path=${lr}></hpu-icon>${e._t(`notifications.mark_all_read`)}
        </button>
      </div>
      ${n.length?g`<ul class="nc-list" aria-label=${e._t(`notifications.title`)}>
            ${ts(n,e=>e.id,n=>t1(e,n,t===`all`,a))}
          </ul>`:g`<div class="nc-empty" data-notifications-empty>
            <hpu-icon class="nc-empty-icon" .path=${sr}></hpu-icon>
            <p class="nc-empty-title">${e._t(`notifications.empty_title`)}</p>
            <p class="nc-empty-body">${e._t(`notifications.empty_body`)}</p>
          </div>`}
    </hpu-modal>
  `}function r1(e){let t=r_(e._notifications,e._activeId);return t.length?g`
    <div class="critical-banners" data-critical-banner>
      ${t.map(t=>{let n=g_(e,t),r=c_(t.actions);return g`
          <section class="critical-banner" role="alert" data-notification=${t.id} aria-label=${`${__(e,`critical`)}: ${n.title}`}>
            <hpu-icon class="critical-icon" .path=${cr}></hpu-icon>
            <div class="critical-body">
              <p class="critical-title"><span class="nc-severity">${__(e,`critical`)}</span> ${n.title}</p>
              ${n.lines.map(e=>g`<p class="nc-line">${e}</p>`)}
              ${r.length?g`<div class="nc-actions">${r.map(n=>e1(e,t,n))}</div>`:v}
            </div>
            <button
              type="button"
              class="critical-dismiss"
              aria-label=${e._t(`notifications.dismiss`)}
              @click=${()=>e._dismissNotification(t)}
            >
              <hpu-icon .path=${dn}></hpu-icon>
            </button>
          </section>
        `})}
    </div>
  `:v}function i1(e,t){let n=e._t(`callout.${t.id}`),r=function(e,t){let n=fg(t,e.hass?.locale?.language||e.hass?.language||`en`);return e._t(`callout.count_${n}`,{count:t})}(e,t.count),i=function(e,t){let n=e._settings,r=t.id===`urgent`?n?.urgent_days:t.id===`expiring_soon`?n?.expiring_days:null;return typeof r==`number`&&r>0?r:null}(e,t),a=t.count-t.names.length;return g`
    <section
      class="callout"
      data-callout=${t.id}
      data-tone=${t.tone}
      aria-label=${`${n}: ${r}`}
    >
      <button
        type="button"
        class="callout-link"
        aria-label=${e._t(`callout.open`,{label:n,count:r})}
        @click=${()=>e._openCallout(t)}
      >
        <hpu-icon class="callout-icon" .path=${t.icon}></hpu-icon>
        <span class="callout-body">
          <span class="callout-title">
            <span class="callout-label">${n}</span>
            <span class="callout-count">${r}</span>
            ${i?g`<span class="callout-days">${e._t(`callout.within_days`,{days:i})}</span>`:v}
          </span>
          <span class="callout-names"
            >${t.names.join(`, `)}${a>0?` ${e._t(`callout.more`,{count:a})}`:``}</span
          >
        </span>
        <hpu-icon class="callout-chevron" .path=${er}></hpu-icon>
      </button>
    </section>
  `}function a1(e,t,n,r,i=v){return g`
    <section class="guide" data-guide=${e} aria-label=${n}>
      <hpu-icon class="guide-icon" .path=${t}></hpu-icon>
      <div class="guide-body">
        <p class="guide-title">${n}</p>
        <p class="guide-text">${r}</p>
        ${i===v?v:g`<div class="guide-actions">${i}</div>`}
      </div>
    </section>
  `}function o1(e,t){let n=e._canWrite();switch(t.kind){case`attention`:return t.callouts.length?g`<section class="attention" aria-labelledby="attention-title">
            <h2 id="attention-title" class="section-title">${e._t(`dashboard.attention_title`)}</h2>
            <div class="callouts">${t.callouts.map(t=>i1(e,t))}</div>
          </section>`:v;case`all_clear`:return a1(`all_clear`,tr,e._t(`dashboard.all_clear_title`),e._t(`dashboard.all_clear_body`));case`fresh_no_stock`:return a1(`fresh`,nr,e._t(`dashboard.fresh_title`),e._t(`dashboard.fresh_body`),g`${n?e._mdButton(e._t(`dashboard.add_items`),{variant:`filled`,onClick:()=>e._addItemsFromDashboard()}):v}
        ${e._mdButton(e._t(`dashboard.open_inventory`),{variant:`outlined`,onClick:()=>e._openInventory()})}`);case`empty_inventory`:return a1(`empty`,nr,e._t(`dashboard.empty_title`),e._t(n?`dashboard.empty_body`:`dashboard.empty_body_readonly`),n?g`${e._mdButton(e._t(`dashboard.add_items`),{variant:`filled`,onClick:()=>e._addItemsFromDashboard()})}
            ${e._mdButton(e._t(`action.add_from_template`),{variant:`outlined`,onClick:()=>e._addFromTemplateFromDashboard()})}`:v);default:return v}}function s1(e){let t=e._assessment,n=t.overall_percent,r=t.water_percent,i=t.food_percent,a=e._completenessPercent(),o=t.supply_hours,s=t.water_supply_hours,c=t.food_supply_hours,l=t.pet_food_target,u=l!=null&&l>0,d=t.pet_food_supply_hours;return g`
    <hpu-grid class="stats" gap="3">
      <hpu-stat-card
        data-stat="readiness"
        label=${e._t(`stat.readiness`)}
        value=${e._pct(n)}
        detail=${e._formatHours(o)}
        detail-tone=${e._detailTone(o)??v}
        tone=${e._cardTone(o)}
        accent="start"
        .icon=${fn}
        clickable
        haspopup="dialog"
        accessible-label=${e._t(`readiness.open`)}
        @hpu-activate=${e._openReadiness}
      ></hpu-stat-card>
      <hpu-stat-card
        data-stat="water"
        label=${e._t(`stat.water`)}
        value=${e._formatAmount(t.water_on_hand,`L`)}
        meta=${`${e._pct(r)} · ${e._formatAmount(t.water_target,`L`)}`}
        detail=${e._formatHours(s)}
        detail-tone=${e._detailTone(s)??v}
        tone=${e._cardTone(s)}
        accent="start"
        .icon=${pn}
        clickable
        haspopup="dialog"
        accessible-label=${e._t(`household.open_water`)}
        @hpu-activate=${()=>e._openHousehold(`water`)}
      ></hpu-stat-card>
      <hpu-stat-card
        data-stat="food"
        label=${e._t(`stat.food`)}
        value=${e._formatAmount(t.food_on_hand,`kcal`)}
        meta=${`${e._pct(i)} · ${e._formatAmount(t.food_target,`kcal`)}`}
        detail=${e._formatHours(c)}
        detail-tone=${e._detailTone(c)??v}
        tone=${e._cardTone(c)}
        accent="start"
        .icon=${mn}
        clickable
        haspopup="dialog"
        accessible-label=${e._t(`household.open_food`)}
        @hpu-activate=${()=>e._openHousehold(`food`)}
      ></hpu-stat-card>
      ${u?g`
            <hpu-stat-card
              data-stat="pet_food"
              label=${e._t(`stat.pet_food`)}
              value=${e._formatAmount(t.pet_food_on_hand,`g`)}
              meta=${`${e._pct(t.pet_food_percent)} · ${e._formatAmount(l,`g`)}`}
              detail=${e._formatHours(d)}
              detail-tone=${e._detailTone(d)??v}
              tone=${e._cardTone(d)}
              accent="start"
              .icon=${hn}
              clickable
              haspopup="dialog"
              accessible-label=${e._t(`household.open_pet_food`)}
              @hpu-activate=${()=>e._openHousehold(`pet_food`)}
            ></hpu-stat-card>
          `:v}
      ${a==null?v:g`
            <hpu-stat-card
              data-stat="completeness"
              label=${e._t(`stat.completeness`)}
              value=${e._pct(a)}
              tone=${e._completenessTone(a)}
              accent="start"
              .icon=${gn}
              clickable
              haspopup="dialog"
              accessible-label=${e._t(`completeness.open`)}
              @hpu-activate=${e._openCompleteness}
            ></hpu-stat-card>
          `}
    </hpu-grid>
  `}function c1(e){let t=mm({pending:e._isPending(),snapshot:e._snapshot});return g`
    <div class="view dashboard" data-view="dashboard" data-state=${t.kind}>
      ${e._templateNotice?g`<div class="field-hint" role="status">${e._templateNotice}</div>`:v}
      ${e._error?g`<div class="error" role="alert">${e._error}</div>`:v}
      ${r1(e)} ${o1(e,t)} ${s1(e)}
      ${t.needsPeople?g`<p class="field-hint needs-people" role="note">
    ${e._t(`dashboard.needs_people_body`)}
    ${e._canWrite()?g`<a class="settings-help-link" href=${id}>${e._t(`dashboard.needs_people_link`)}</a>`:g`${e._t(`settings_help.admin_only`)}`}
  </p>`:v}
    </div>
  `}function l1(e){return{id:e.id,name:e.name,type:e.type??``,foodPerDay:e.food_grams_per_day,waterPerDay:e.water_liters_per_day}}function u1(e){return{key:e.key,count:e.count,caloriesPerPerson:e.calories_per_day,waterPerPerson:e.water_liters_per_day,caloriesSubtotal:e.count*e.calories_per_day,waterSubtotal:e.count*e.water_liters_per_day}}function d1(e){if(!e)return null;let t=(e.age_categories&&e.age_categories.length>0?e.age_categories:e.number_of_people==null?[]:[{key:`adults`,count:e.number_of_people,calories_per_day:e.calories_per_person_per_day,water_liters_per_day:e.water_liters_per_person_per_day}]).map(u1);if(t.reduce((e,t)=>e+t.count,0)<=0)return null;let n=(e.pets??[]).map(l1),r=n.reduce((e,t)=>e+t.waterPerDay,0);return{rows:t,pets:n,dailyCalories:t.reduce((e,t)=>e+t.caloriesSubtotal,0),dailyWater:t.reduce((e,t)=>e+t.waterSubtotal,0)+r,dailyPetWater:r,dailyPetFood:n.reduce((e,t)=>e+t.foodPerDay,0),days:e.duration_hours/24}}function f1(e){return{rows:e.rows.map(e=>({key:e.key,count:e.count,waterPerPerson:e.waterPerPerson,waterSubtotal:e.waterSubtotal})),pets:e.pets.map(e=>({id:e.id,name:e.name,type:e.type,waterPerDay:e.waterPerDay})),dailyPets:e.dailyPetWater,dailyTotal:e.dailyWater,periodTotal:e.dailyWater*e.days,days:e.days}}function p1(e,t){let n=d1(e._settings);return g`
    <hpu-modal
      class="household-dialog"
      open
      heading=${e._t(t===`water`?`household.water_title`:t===`food`?`household.food_title`:`household.pet_food_title`)}
      @hpu-close=${e._closeHousehold}
    >
      ${cm()}
      ${n?t===`water`?t0(e,n):t===`food`?_1(e,n):e0(e,n):t===`pet_food`?g`<p class="field-hint">${e._t(`household.not_configured`)}</p>`:h1(e)}
      ${od(e,t)}
    </hpu-modal>
  `}function m1(e,t,n,r=[]){return g`<hpu-data-table
    class="summary-table"
    label=${e}
    .columns=${t}
    .rows=${n}
    .footer=${r}
  ></hpu-data-table>`}function h1(e){return g`<p class="field-hint no-people-hint">${e._t(`household.no_people`)}</p>`}function g1(e){return e.type?`${e.name} (${e.type})`:e.name}function _1(e,t){let n={rows:t.rows.map(e=>({key:e.key,count:e.count,caloriesPerPerson:e.caloriesPerPerson,caloriesSubtotal:e.caloriesSubtotal})),dailyTotal:t.dailyCalories,periodTotal:t.dailyCalories*t.days,days:t.days},r=Math.round(n.days*10)/10,i=n.rows.filter(e=>e.count>0);return i.length===0?h1(e):m1(e._t(`household.food_title`),[{key:`category`,label:e._t(`household.category`)},{key:`count`,label:e._t(`household.count`),align:`end`},{key:`perPerson`,label:e._t(`household.per_person`),align:`end`},{key:`subtotal`,label:e._t(`household.subtotal`),align:`end`}],i.map(t=>({category:e._t(`household.${t.key}`),count:t.count,perPerson:e._formatAmount(t.caloriesPerPerson,`kcal`),subtotal:e._formatAmount(t.caloriesSubtotal,`kcal`)})),[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`kcal`)},{label:e._t(`household.total_period`,{days:r}),value:e._formatAmount(n.periodTotal,`kcal`)}])}function e0(e,t){let n={rows:t.pets.map(e=>({id:e.id,name:e.name,type:e.type,foodPerDay:e.foodPerDay})),dailyTotal:t.dailyPetFood,periodTotal:t.dailyPetFood*t.days,days:t.days},r=Math.round(n.days*10)/10;return m1(e._t(`household.pet_food_title`),[{key:`pet`,label:e._t(`household.pet`)},{key:`perDay`,label:e._t(`household.food_per_day`),align:`end`}],n.rows.map(t=>({pet:g1(t),perDay:e._formatAmount(t.foodPerDay,`g`)})),[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`g`)},{label:e._t(`household.pet_food_period`,{days:r}),value:e._formatAmount(n.periodTotal,`g`)}])}function t0(e,t){let n=f1(t),r=Math.round(n.days*10)/10,i=[{label:e._t(`household.total_per_day`),value:e._formatAmount(n.dailyTotal,`L`)},{label:e._t(`household.total_period`,{days:r}),value:e._formatAmount(n.periodTotal,`L`)}],a=n.rows.filter(e=>e.count>0),o=a.length===0?h1(e):m1(e._t(`household.water_title`),[{key:`category`,label:e._t(`household.category`)},{key:`count`,label:e._t(`household.count`),align:`end`},{key:`perPerson`,label:e._t(`household.per_person`),align:`end`},{key:`subtotal`,label:e._t(`household.subtotal`),align:`end`}],a.map(t=>({category:e._t(`household.${t.key}`),count:t.count,perPerson:e._formatAmount(t.waterPerPerson,`L`),subtotal:e._formatAmount(t.waterSubtotal,`L`)})),n.pets.length>0?[]:i);return n.pets.length===0?o:g`${o}${m1(e._t(`household.pet`),[{key:`pet`,label:e._t(`household.pet`)},{key:`perDay`,label:e._t(`household.water_per_day`),align:`end`}],n.pets.map(t=>({pet:g1(t),perDay:e._formatAmount(t.waterPerDay,`L`)})),i)}`}function n0(e){let t=e._form,n=e._optionList(e._settings?.locations??[],t.location||``),r=e._optionList(e._settings?.categories??[],t.category||``),i=e._formReadiness(),a=e._formTotalContents(),o=e._formTotalLiters(),s=e._formTotalCalories(),c=e._contentsUnitLabel(t.contents_unit||`unit`),l=``;a!=null&&t.contents_unit&&(l=`Total on hand: ${e._formatMeasureNumber(a)} ${c}`,o!=null&&(l+=` · ${e._formatMeasureNumber(o)} L`),s!=null&&(l+=` · ${e._formatMeasureNumber(s)} kcal`));let u=e._canWrite();return g`
    <hpu-modal
      open
      fullscreen-mobile
      heading=${e._editing?e._t(`dialog.edit_title`):e._t(`dialog.add_title`)}
      @hpu-close=${t=>{t.detail.reason===`backdrop`?t.preventDefault():e._closeDialog()}}
    >
      ${e._touch?cm():v}
      <hpu-form
        @hpu-submit=${()=>void e._save()}
        @hpu-invalid=${()=>void e._save()}
      >
        <hpu-form-section heading="Details" plain>
          ${X(e,`barcode`,e._t(`field.barcode`),{write:u,error:e._barcodeError,end:u?g`
                  ${e._mdButton(e._t(`action.scan`),{variant:`outlined`,disabled:e._scanning,onClick:()=>void e._scanBarcode()})}
                  ${e._mdButton(e._t(`action.lookup`),{variant:`outlined`,disabled:e._scanning||!(t.barcode||``).trim(),onClick:()=>void e._lookupBarcode()})}
                `:void 0})}
          ${X(e,`name`,`Name`,{write:u,required:u})}
          <div class="row2">
            ${i0(e,`location`,`Location`,n.map(e=>({value:e,label:e})),{write:u,required:u,placeholder:`Select location`,searchable:!0})}
            ${i0(e,`category`,`Category`,r.map(e=>({value:e,label:e})),{write:u,required:u,placeholder:`Select category`,searchable:!0})}
          </div>
          ${i0(e,`priority`,e._t(`field.priority`),ar.map(t=>({value:t,label:e._t(`priority.${t}`)})),{write:u,fallback:`important`})}
          ${X(e,`notes`,e._t(`field.notes`),{write:u})}
        </hpu-form-section>

        <hpu-form-section heading="Stock" plain>
          <div class="row3">
            ${X(e,`quantity`,`Quantity`,{write:u,required:u,numeric:!0,fallback:`1`,hint:l})}
            ${X(e,`desired_quantity`,`Desired quantity`,{write:u,numeric:!0,fallback:`0`})}
            ${i0(e,`unit`,`Unit`,rr.map(e=>({value:e,label:or(e)})),{write:u,required:u,fallback:`piece`})}
          </div>
          <div class="row2">
            ${X(e,`contents_per_unit`,`Contents per unit`,{write:u,required:u&&(i===`food`||i===`water`||i===`pet_food`),numeric:!0,hint:`How much is in one bottle, can, or pack?`})}
            ${i0(e,`contents_unit`,`Contents unit`,ir.map(e=>({value:e,label:or(e)})),{write:u,required:u&&(i===`food`||i===`water`||i===`pet_food`),placeholder:`Select unit`,hint:`Liter, milliliter, gram, or kilogram for one stock unit.`})}
          </div>
          ${e._showCaloriesField()?X(e,`calories_per_content`,`Calories (kcal) per ${c}`,{write:u,required:u&&i===`food`,numeric:!0,hint:`Calories per contents unit${s==null?``:` · Total calories on hand: ${e._formatMeasureNumber(s)} kcal`}`}):v}
          ${i===`none`?g`<div class="field-hint">
                Category is not mapped to food, water or pet food — this item will not
                count toward readiness.
              </div>`:v}
        </hpu-form-section>

        <hpu-form-section heading="Dates" plain>
          ${X(e,`expiry_date`,`Expiry`,{write:u,type:`date`})}
        </hpu-form-section>

        ${e._error?g`<div class="error" role="alert">${e._error}</div>`:v}
      </hpu-form>
      <div slot="actions">
        ${e._mdButton(u?e._t(`action.cancel`):e._t(`action.close`),{variant:`text`,onClick:e._closeDialog})}
        ${u?e._mdButton(e._t(`action.save`),{variant:`filled`,disabled:e._saving,onClick:()=>void e._save()}):v}
      </div>
    </hpu-modal>
  `}function X(e,t,n,r){return g`<hpu-input
    name=${t}
    label=${n}
    type=${r.type??`text`}
    inputmode=${r.numeric?`decimal`:``}
    hint=${r.hint??``}
    error=${r.error??e._fieldErrors[t]??``}
    ?required=${r.required??!1}
    ?disabled=${!r.write}
    .value=${e._form[t]||r.fallback||``}
    @hpu-input=${r.numeric?r0(e,t):e._onField(t)}
    >${r.end?g`<span slot="end" class="field-end">${r.end}</span>`:v}</hpu-input
  >`}function r0(e,t){let n=e._onField(t);return e=>{let t=rf(e.detail.value);t!==e.detail.value&&(e.currentTarget.value=t),n(new CustomEvent(`hpu-input`,{detail:{value:t}}))}}function i0(e,t,n,r,i){return lu({touch:e._touch,name:t,label:n,placeholder:i.placeholder,hint:i.hint,error:e._fieldErrors[t],required:i.required,disabled:!i.write,searchable:i.searchable??!1,options:r,value:e._form[t]||i.fallback||``,onChange:n=>e._onField(t)(new CustomEvent(`hpu-change`,{detail:{value:n}}))})}function a0(e){return g`
    <hpu-section class="pending-notice" heading=${e._t(`wizard.pending_title`)}>
      <p role="status">${e._t(`wizard.pending_notice`)}</p>
    </hpu-section>
  `}function o0(e,t,n){let r=e.length?Math.round((t+1)/e.length*100):0;return g`
    <nav class="stepper" aria-label=${n.label}>
      <ol class="stepper-full">
        ${e.map((e,r)=>{let i=r<t?`done`:r===t?`active`:`todo`;return g`<li
            class="step ${i}"
            data-step=${e.id}
            aria-current=${i===`active`?`step`:`false`}
          >
            <span class="step-dot" aria-hidden="true">${i===`done`?`✓`:r+1}</span>
            <span class="step-label">${e.label}</span>
            ${i===`done`?g`<span class="sr-only">(${n.done})</span>`:``}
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
  `}var s0=o`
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
`;function Z(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var c0=[`people`,`duration`,`pets`,`items`,`review`],l0=[`items`,`review`],Q=class extends y{constructor(...e){super(...e),this.configEntryId=null,this.mode=`first`,this.prefill=null,this.modal=!1,this._step=`intro`,this._form=ah(),this._saved=null,this._showErrors=!1,this._preview=null,this._texts=null,this._previewBusy=!1,this._previewError=``,this._choice=_h(),this._ignoredOpen={},this._detailOpen={},this._verified=null,this._busy=!1,this._error=``,this._alive=!1,this._previewToken=0,this._t=hp(()=>this.hass),this._next=()=>{if(this._busy)return;if(this._stepError(this._step)){this._showErrors=!0;return}this._showErrors=!1,this._error=``;let e=this._flow[this._flow.indexOf(this._step)+1];e&&(this._step=e,e===`items`&&this._loadPreview())},this._back=()=>{if(this._busy)return;this._showErrors=!1,this._error=``;let e=this._flow,t=e.indexOf(this._step);t<=0?this.mode===`first`&&(this._step=`intro`):this._step=e[t-1]},this._continue=()=>{this._step=`people`},this._close=()=>{this.dispatchEvent(new CustomEvent(`wizard-close`,{bubbles:!0,composed:!0}))},this._skip=async()=>{if(!this._busy){this._busy=!0,this._error=``;try{await ml(this.hass,this.configEntryId),this._done(null)}catch(e){this._alive&&(this._error=this._errorText(e))}finally{this._alive&&(this._busy=!1)}}},this._apply=async()=>{if(this._busy||!this._preview)return;let e=tg(this._preview,this._choice);this._busy=!0,this._error=``;try{let t=await pl(this.hass,this._answers(),e.selected,e.ignored,this.configEntryId);this._done(t)}catch(e){this._alive&&(this._error=this._errorText(e))}finally{this._alive&&(this._busy=!1)}},this._addPet=()=>{this._form={...this._form,pets:[...this._form.pets,{name:``,type:``,food:``,water:``}]}}}connectedCallback(){super.connectedCallback(),this._alive=!0,this.mode===`add`?(this._step=`items`,this._startAdd()):(this._step=`intro`,this._form=ah(),this._loadTexts())}willUpdate(e){this.mode===`add`&&e.has(`prefill`)&&this._alive&&this.prefill&&!this._saved&&this._startAdd()}_startAdd(){this.prefill&&(this._saved=oh(this.prefill),this._preview=null,this._choice=_h(),this._loadPreview())}_answers(){return this.mode===`add`&&this._saved?this._saved.answers:hh(this._form)}disconnectedCallback(){super.disconnectedCallback(),this._alive=!1,this._previewToken++}get _language(){return this.hass?.locale?.language||this.hass?.language||`en`}_serverText(e){return rg({texts:{...this._texts,...this._preview?.texts}},e,this._language)}_text(e,t){return this._serverText(e)||this._t(t)}async _loadTexts(){if(!(dh(this._form)||ph(this._form)))try{let e=await fl(this.hass,hh({...this._form,pets:[]}),this.configEntryId);this._alive&&e?.texts&&(this._texts=e.texts),this._alive&&e&&(this._verified=sg(e))}catch{}}async _loadPreview(){let e=++this._previewToken;this._previewBusy=!0,this._previewError=``;try{let t=await fl(this.hass,this._answers(),this.configEntryId);if(!this._alive||e!==this._previewToken)return;this._preview=t,this._verified=sg(t),t.texts&&(this._texts=t.texts)}catch(t){if(!this._alive||e!==this._previewToken)return;this._preview=null,this._previewError=this._errorText(t)}finally{this._alive&&e===this._previewToken&&(this._previewBusy=!1)}}_errorText(e){let t=og(ag(e));return t===`wizard.error_generic`?this._t(t,{message:P(e)}):this._t(t)}get _flow(){return this.mode===`add`?l0:c0}_stepError(e){return e===`people`?dh(this._form)!==null:e===`duration`?ph(this._form)!==null:e===`pets`&&mh(this._form).some(e=>Object.keys(e).length>0)}_done(e){this.dispatchEvent(new CustomEvent(`wizard-done`,{detail:{mode:this.mode,result:e},bubbles:!0,composed:!0}))}_setCount(e,t){this._form={...this._form,counts:{...this._form.counts,[e]:t}}}_setPet(e,t){this._form={...this._form,pets:this._form.pets.map((n,r)=>r===e?{...n,...t}:n)}}_removePet(e){this._form={...this._form,pets:this._form.pets.filter((t,n)=>n!==e)}}_updateChoice(e){this._choice={unchecked:e.unchecked??this._choice.unchecked,ignoredNow:e.ignoredNow??this._choice.ignoredNow,restored:e.restored??this._choice.restored}}_toggleRow(e,t){let n=new Set(this._choice.unchecked);t?n.delete(e):n.add(e),this._updateChoice({unchecked:n})}_toggleAll(e,t){let n=new Set(this._choice.unchecked);for(let r of e)t?n.delete(r):n.add(r);this._updateChoice({unchecked:n})}_ignoreRow(e){let t=new Set(this._choice.ignoredNow);t.add(e),this._updateChoice({ignoredNow:t})}_restoreRow(e){let t=new Set(this._choice.ignoredNow),n=new Set(this._choice.restored),r=new Set(this._choice.unchecked);t.delete(e)||n.add(e),r.delete(e),this._updateChoice({ignoredNow:t,restored:n,unchecked:r})}render(){let e=this.mode===`add`?this._t(`dialog.template_title`):this._t(`wizard.title`),t=g`${this._renderBody()}`,n=this._renderActions();return this.modal?g`<hpu-modal
        open
        fullscreen-mobile
        class="wizard-modal"
        heading=${e}
        @hpu-close=${e=>{e.detail?.reason===`backdrop`?e.preventDefault():this._close()}}
      >
        ${su()?cm():v}
        ${t}
        <div slot="actions" class="actions">${n}</div>
      </hpu-modal>`:g`<section class="wizard-inline" aria-label=${this._t(`wizard.title`)}>
      ${t}
      <div class="actions inline-actions">${n}</div>
      ${this._step===`intro`?g`<p class="field-hint skip-hint">${this._t(`wizard.intro_skip_hint`)}</p>`:v}
    </section>`}_btn(e,t,n,r=!1,i=``,a=`primary`,o=`md`){return g`<hpu-button
      class=${i}
      variant=${t}
      tone=${a}
      size=${o}
      ?disabled=${r}
      @hpu-click=${n}
      >${e}</hpu-button
    >`}_renderActions(){let e=this._step;if(e===`intro`)return g`${this._btn(this._t(`wizard.skip`),`outlined`,this._skip,this._busy,`wizard-skip`)}
      ${this._btn(this._t(`wizard.continue`),`filled`,this._continue,this._busy,`wizard-continue`)}`;let t=this.mode===`add`?this._btn(this._t(`action.cancel`),`text`,this._close,this._busy,`wizard-cancel`):v,n=e===`people`||e===`items`&&this.mode===`add`?v:this._btn(this._t(`wizard.back`),`text`,this._back,this._busy,`wizard-back`);if(e===`review`){let e=this._preview?tg(this._preview,this._choice):null,r=this.mode===`add`&&(!e||e.selectedCount+e.ignoredCount===0),i=this.mode===`first`?this._t(`wizard.finish`,{n:e?.selectedCount??0}):this._t(`template.add_selected`,{n:e?.selectedCount??0});return g`${t}${n}${this._btn(i,`filled`,this._apply,this._busy||!this._preview||r,`wizard-apply`)}`}let r=this._busy||e===`items`&&(this._previewBusy||!this._preview);return g`${t}${n}${this._btn(this._t(`wizard.next`),`filled`,this._next,r,`wizard-next`)}`}_renderBody(){let e=this._step;return g`
      ${this.mode===`first`?this._renderStepper():v}
      ${this.mode===`add`&&e===`items`?this._renderContext():v}
      ${e===`intro`?this._renderIntro():v}
      ${e===`people`?this._renderPeople():v}
      ${e===`duration`?this._renderDuration():v}
      ${e===`pets`?this._renderPets():v}
      ${e===`items`?this._renderItems():v}
      ${e===`review`?this._renderReview():v}
      ${this._error?g`<div class="error" role="alert">${this._error}</div>`:v}
    `}_renderStepper(){let e=c0.indexOf(this._step);if(e<0)return v;let t=c0.map(e=>({id:e,label:this._t(`wizard.step_${e}`)}));return o0(t,e,{label:this._t(`wizard.stepper_label`),done:this._t(`wizard.step_done`),compact:this._t(`wizard.step_compact`,{n:e+1,total:c0.length,label:t[e].label})})}_count(e,t){let n=new Intl.PluralRules(this._language).select(t)===`one`;return this._t(`wizard.ctx_${e}_${n?`one`:`other`}`,{n:this._formatNumber(t)})}_renderContext(){let e=this._saved?.context;if(!e)return v;if(e.assumed)return g`<p class="field-hint add-context" role="note">${this._t(`wizard.add_context_none`)}</p>`;let t=[...th.filter(t=>e.counts[t]>0).map(t=>this._count(t,e.counts[t])),this._count(`days`,e.days),...e.pets>0?[this._count(`pets`,e.pets)]:[]];return g`<p class="field-hint add-context" role="note">
      ${this._t(`wizard.add_context`,{summary:t.join(`, `)})}
    </p>`}_renderIntro(){return g`
      <h3 class="step-title">${this._t(`wizard.intro_title`)}</h3>
      <p>${this._t(`wizard.intro_text`)}</p>
    `}_numberField(e,t,n,r={}){return g`<hpu-input
      name=${r.name??``}
      label=${e}
      inputmode="numeric"
      hint=${r.hint??``}
      error=${r.error?this._t(r.error):``}
      .value=${t}
      @hpu-input=${e=>n(e.detail.value)}
    ></hpu-input>`}_renderPeople(){let e=this._showErrors?dh(this._form):null;return g`
      <h3 class="step-title">${this._t(`wizard.people_title`)}</h3>
      <div class="grid2">
        ${th.map(e=>this._numberField(this._t(`household.${e}`),this._form.counts[e],t=>this._setCount(e,t),{name:`count_${e}`}))}
      </div>
      ${e?g`<div class="error" role="alert">${this._t(e)}</div>`:v}
    `}_minimumNote(){return this._verified===null?``:this._verified?this._text(`duration_min_verified`,`wizard.duration_min_verified`):this._text(`duration_min_common`,`wizard.duration_min_common`)}_chooseDuration(e){this._form={...this._form,durationChoice:e}}_renderDuration(){let e=[{value:`72`,label:this._t(`wizard.duration_72`)},{value:`168`,label:this._t(`wizard.duration_168`)},{value:`336`,label:this._t(`wizard.duration_336`)},{value:`720`,label:this._t(`wizard.duration_720`)},{value:ih,label:this._t(`wizard.duration_custom`)}],t=this._form.durationChoice===ih,n=this._showErrors?ph(this._form):null,r=lg(this._form),i=this._minimumNote();return g`
      <h3 class="step-title" id="duration-title">${this._t(`wizard.duration_title`)}</h3>
      <div class="duration-choice" role="radiogroup" aria-labelledby="duration-title">
        ${e.map(e=>{let t=this._form.durationChoice===e.value,n=e.value===`72`;return g`<div class="duration-option" data-value=${e.value}>
            <label class="radio">
              <input
                type="radio"
                name="duration"
                value=${e.value}
                .checked=${t}
                @change=${()=>this._chooseDuration(e.value)}
              />
              <span class="radio-label">${e.label}</span>
              ${n&&this._verified===!0?g`<hpu-badge class="basis-badge official" tone="success" size="sm"
                    >${this._t(`wizard.badge_official`)}</hpu-badge
                  >`:v}
            </label>
            ${n&&i?g`<p class="field-hint option-note duration-note">${i}</p>`:v}
          </div>`})}
      </div>
      ${t?g`<div class="custom-duration">
            ${this._numberField(this._t(`wizard.duration_custom_label`),this._form.customDuration,e=>{this._form={...this._form,customDuration:e}},{name:`custom_duration`,error:n??void 0})}
            ${r===null?v:g`<span class="custom-hours" aria-live="polite"
                  >${this._t(`wizard.duration_custom_hours`,{n:this._formatNumber(r)})}</span
                >`}
          </div>`:v}
      ${n&&!t?g`<div class="error" role="alert">${this._t(n)}</div>`:v}
    `}_renderPets(){let e=mh(this._form);return g`
      <h3 class="step-title">${this._t(`wizard.pets_title`)}</h3>
      <p class="field-hint">${this._t(`wizard.pets_hint`)}</p>
      ${this._form.pets.map((t,n)=>g`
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
            ${this._btn(this._t(`wizard.pet_remove`),`text`,()=>this._removePet(n),!1,`pet-remove`,`danger`)}
          </div>
        `)}
      ${this._btn(this._t(`wizard.pet_add`),`outlined`,this._addPet,!1,`pet-add`)}
    `}_quantity(e,t){if(e.key===`emergency_cash`)return`${t.cash.currency} ${this._formatNumber(e.desired_quantity)}`;let n=e.desired_quantity,r=pg(e.unit,n,this._language);return`${this._formatNumber(n)} ${r?this._t(r):e.unit}`}_detailLines(e){return ug(e,this._verified===!0,{listedBy:this._t(`wizard.listed_by`),noSource:this._text(`detail_no_source`,`wizard.no_source`),estimate:this.mode===`add`?this._text(`detail_estimate_add`,`wizard.detail_estimate_add`):this._text(`detail_estimate`,`wizard.detail_estimate`),official:this._text(`detail_official`,`wizard.detail_official`),hint:this._serverText(e.hint),language:this._language})}_badge(){return g`<hpu-badge class="basis-badge official" tone="success" size="sm"
      >${this._t(`wizard.badge_official`)}</hpu-badge
    >`}_renderRow(e,t,n){let r=gh(e,t.key),i=!!this._detailOpen[r],a=`detail-${e}-${t.key}`.replace(/[^a-zA-Z0-9_-]/g,`_`),o=cg(t,this._verified===!0);return g`<div class="row" data-row=${r}>
      <div class="row-line">
        <div class="row-name">
          <hpu-checkbox
            class="row-check"
            .checked=${!this._choice.unchecked.has(r)}
            @hpu-change=${e=>this._toggleRow(r,e.detail.checked)}
            >${t.name}</hpu-checkbox
          >
          ${o?this._badge():v}
        </div>
        <span class="row-qty">${this._quantity(t,n)}</span>
        <button
          type="button"
          class="detail-toggle"
          aria-expanded=${i?`true`:`false`}
          aria-controls=${a}
          aria-label=${this._t(`wizard.detail_toggle_item`,{name:t.name})}
          @click=${()=>{this._detailOpen={...this._detailOpen,[r]:!i}}}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" class=${i?`open`:``}>
            <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        ${this._btn(this._t(`template.ignore`),`text`,()=>this._ignoreRow(r),this._busy,`row-ignore`,`primary`,`sm`)}
      </div>
      <div class="row-detail" id=${a} ?hidden=${!i}>
        ${this._detailLines(t).map(e=>g`<p>${e}</p>`)}
      </div>
    </div>`}_renderItems(){if(this._previewBusy)return g`<p class="field-hint">${this._t(`wizard.loading`)}</p>`;let e=this._preview;if(!e)return g`<div class="error" role="alert">${this._previewError}</div>
        ${this._btn(this._t(`wizard.retry`),`outlined`,()=>void this._loadPreview(),!1,`wizard-retry`)}`;let t=tg(e,this._choice);return g`
      <h3 class="step-title">${this._t(`wizard.items_title`)}</h3>
      <p class="field-hint">${this._t(`template.skip_existing`)}</p>
      ${t.existingCount?g`<p class="field-hint existing-note">
            ${this._t(`wizard.existing_note`,{n:t.existingCount})}
          </p>`:v}
      ${e.templates.map(t=>{let n=ng(t.id,t.items,this._choice),r=n.every(e=>!this._choice.unchecked.has(e)),i=t.items.filter(e=>{let n=eg(t.id,e,this._choice);return n===`selected`||n===`unchecked`}),a=t.items.filter(e=>{let n=eg(t.id,e,this._choice);return n===`ignored`||n===`ignored_now`});if(!i.length&&!a.length)return v;let o=!!this._ignoredOpen[t.id];return g`
          <section class="tpl" data-template=${t.id}>
            <div class="tpl-head">
              <h4>${t.name}</h4>
              ${n.length?g`<hpu-checkbox
                    class="tpl-all"
                    .checked=${r}
                    @hpu-change=${()=>this._toggleAll(n,!r)}
                    >${this._t(`template.select_all`)}</hpu-checkbox
                  >`:v}
            </div>
            ${i.map(n=>this._renderRow(t.id,n,e))}
            ${a.length?g`<div class="ignored-block">
                  ${this._btn(this._t(o?`template.hide_ignored`:`template.show_ignored`,{n:a.length}),`text`,()=>{this._ignoredOpen={...this._ignoredOpen,[t.id]:!o}},!1,`ignored-toggle`)}
                  ${o?a.map(e=>{let n=gh(t.id,e.key);return g`<div class="row ignored-row" data-row=${n}>
                          <span class="row-name">${e.name}</span>
                          ${this._btn(this._t(`template.restore`),`text`,()=>this._restoreRow(n),this._busy,`row-restore`)}
                        </div>`}):v}
                </div>`:v}
          </section>
        `})}
      <p class="field-hint">
        <a href=${ig} target="_blank" rel="noopener noreferrer"
          >${this._t(`wizard.sources_link`)}</a
        >
      </p>
    `}_formatNumber(e){return new Intl.NumberFormat(this._language,{maximumFractionDigits:1}).format(e)}_renderReview(){let e=this._preview;if(!e)return v;let t=tg(e,this._choice),n=this._answers(),r=Object.values(n.counts).reduce((e,t)=>e+t,0),i=this.mode===`add`,a=Math.round(n.duration_hours/24*10)/10,o=e.targets,s=this._verified===!1?`review_footer_common`:`review_footer`,c=this._text(s,`wizard.${s}`),l=this._text(`review_reminder`,`wizard.review_reminder`);return g`
      <h3 class="step-title">${this._t(`wizard.review_title`)}</h3>
      ${i?v:g`<p class="review-summary">
              ${this._t(`wizard.review_household`,{people:r,days:this._formatNumber(a)})}
              ${n.pets.length?this._t(`wizard.review_pets`,{n:n.pets.length}):``}
            </p>
            <ul class="targets">
              <li>${this._t(`stat.water`)}: ${this._formatNumber(o.water_liters)} L</li>
              <li>${this._t(`stat.food`)}: ${this._formatNumber(o.food_kcal)} kcal</li>
              ${o.pet_food_g>0?g`<li>${this._t(`stat.pet_food`)}: ${this._formatNumber(o.pet_food_g)} g</li>`:v}
            </ul>`}
      <p class="review-counts">
        ${this._t(`wizard.review_items`,{n:t.selectedCount})}
        ${t.ignoredCount?this._t(`wizard.review_ignored`,{n:t.ignoredCount}):``}
      </p>
      ${e.templates.map(t=>{let n=t.items.filter(e=>eg(t.id,e,this._choice)===`selected`);return n.length?g`<section class="tpl review-tpl" data-template=${t.id}>
              <h4>${t.name}</h4>
              <ul>
                ${n.map(n=>g`<li data-row=${gh(t.id,n.key)}>
                    ${n.name} <span class="row-qty">${this._quantity(n,e)}</span>
                    ${cg(n,this._verified===!0)?this._badge():v}
                  </li>`)}
              </ul>
            </section>`:v})}
      ${i?v:g`<p class="field-hint">${this._t(`wizard.first_saves`)}</p>`}
      <p class="field-hint review-footer">${c}</p>
      <p class="field-hint review-reminder">${l}</p>
    `}static{this.styles=o`
    /*
     * One type scale for the whole wizard: body (names, quantities, Select all) 0.875rem,
     * secondary text (hints, details) 0.8rem, step titles 1.05rem.
     */
    :host {
      display: block;
      color: var(--hpu-text);
      font-size: 0.875rem;
    }
    /* The first-setup wizard is a centred column, not the full width of a desktop. */
    .wizard-inline {
      display: block;
      box-sizing: border-box;
      width: 100%;
      max-width: 700px;
      margin-inline: auto;
    }
    ${s0}
    .step-title {
      margin: 0 0 8px;
      font-size: 1.05rem;
    }
    p {
      margin: 8px 0;
    }
    .field-hint {
      color: var(--hpu-text-muted);
      font-size: 0.8rem;
      line-height: 1.4;
      margin: 4px 0;
    }
    .skip-hint {
      text-align: right;
      margin-top: 8px;
    }
    .error {
      color: var(--hpu-danger-text);
      font-size: 0.875rem;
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
    .duration-choice {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 8px;
    }
    .duration-option .radio {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px 8px;
      min-height: 2rem;
      cursor: pointer;
    }
    .duration-option input[type="radio"] {
      accent-color: var(--hpu-primary-solid, var(--hpu-accent));
      width: 1.1rem;
      height: 1.1rem;
      margin: 0;
    }
    .option-note {
      margin: 0 0 4px 1.85rem;
    }
    .custom-duration {
      display: flex;
      align-items: flex-end;
      gap: 12px;
      margin: 4px 0 8px 1.85rem;
    }
    .custom-hours {
      color: var(--hpu-text-muted);
      padding-bottom: 8px;
      white-space: nowrap;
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
    .pet-remove {
      margin-top: 8px;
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
    /* The library checkbox sets its own label size; bring it onto the wizard scale. */
    .tpl-all,
    .row-check {
      --_font: 0.875rem;
      font-size: 0.875rem;
    }
    .row {
      padding: 4px 0;
      border-bottom: 1px solid var(--hpu-border);
    }
    /* One line: checkbox + name, quantity, details toggle, Ignore. */
    .row-line {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto auto auto;
      align-items: center;
      gap: 4px 6px;
    }
    .row-name {
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
    }
    .row-name .basis-badge {
      margin-left: 2rem;
    }
    .row-qty {
      color: var(--hpu-text-muted);
      font-size: 0.875rem;
      white-space: nowrap;
    }
    .detail-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--hpu-text-muted);
      cursor: pointer;
    }
    .detail-toggle:hover {
      background: var(--hpu-surface-raised);
    }
    .detail-toggle:focus-visible {
      outline: 2px solid var(--hpu-primary-solid, var(--hpu-accent));
      outline-offset: 1px;
    }
    .detail-toggle svg {
      transition: transform 0.15s;
    }
    .detail-toggle svg.open {
      transform: rotate(180deg);
    }
    .row-detail {
      margin: 0 0 4px 2rem;
      font-size: 0.8rem;
      line-height: 1.4;
      color: var(--hpu-text-muted);
    }
    .row-detail[hidden] {
      display: none;
    }
    .row-detail p {
      margin: 2px 0;
    }
    .ignored-row {
      display: flex;
      align-items: center;
      gap: 8px;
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
      .skip-hint {
        text-align: left;
      }
      .custom-duration {
        margin-left: 0;
      }
    }
  `}};Z([b({attribute:!1})],Q.prototype,`hass`,void 0),Z([b({attribute:!1})],Q.prototype,`configEntryId`,void 0),Z([b()],Q.prototype,`mode`,void 0),Z([b({attribute:!1})],Q.prototype,`prefill`,void 0),Z([b({type:Boolean})],Q.prototype,`modal`,void 0),Z([x()],Q.prototype,`_step`,void 0),Z([x()],Q.prototype,`_form`,void 0),Z([x()],Q.prototype,`_saved`,void 0),Z([x()],Q.prototype,`_showErrors`,void 0),Z([x()],Q.prototype,`_preview`,void 0),Z([x()],Q.prototype,`_texts`,void 0),Z([x()],Q.prototype,`_previewBusy`,void 0),Z([x()],Q.prototype,`_previewError`,void 0),Z([x()],Q.prototype,`_choice`,void 0),Z([x()],Q.prototype,`_ignoredOpen`,void 0),Z([x()],Q.prototype,`_detailOpen`,void 0),Z([x()],Q.prototype,`_verified`,void 0),Z([x()],Q.prototype,`_busy`,void 0),Z([x()],Q.prototype,`_error`,void 0),customElements.get(`ready-home-wizard`)||customElements.define(`ready-home-wizard`,Q),function(){for(let[e,t]of[[`hpu-modal`,ed],[`hpu-filter-bar`,ed],[`hpu-select`,ed]]){let n=customElements.get(e);n?.addInitializer&&!Object.prototype.hasOwnProperty.call(n,`__rhFit`)&&(n.__rhFit=!0,n.addInitializer(e=>{e.addController({hostConnected:()=>void e.updateComplete.then(()=>nd(e.shadowRoot,t))})}))}}();var u0=`/api/ready_home/brand`,d0=`${u0}/logo.png`,f0=`${u0}/logo@2x.png`,p0=`${u0}/dark_logo.png`,m0=`${u0}/dark_logo@2x.png`,h0=6e3,g0=!1;function _0(){g0||(g0=!0,mi(document))}var $=class e extends y{constructor(...e){super(...e),this.narrow=!1,this._households=[],this._activeId=null,this._snapshot=null,this._settings=null,this._search=``,this._filterStatus=[],this._filterLocation=``,this._filterCategory=``,this._filterReadiness=``,this._sort=`name`,this._dialogOpen=!1,this._editing=null,this._form={},this._error=``,this._barcodeError=``,this._fieldErrors={},this._saving=!1,this._scanning=!1,this._pendingRemoveIds=[],this._completenessOpen=!1,this._menu=null,this._view=ep,this._viewReady=!1,this._readinessOpen=!1,this._householdModal=null,this._wizardOpen=!1,this._wizardSession=0,this._templateNotice=``,this._templateNoticeTimer=null,this._notifications=[],this._notifSupported=null,this._centerOpen=!1,this._centerBaseline=null,this._notifScope=`household`,this._liveMessage=``,this._notifUnsub=null,this._notifGeneration=0,this._notifStarting=!1,this._notifSeen=null,this._notifConnection=null,this._unsub=null,this._unsubHouseholds=null,this._householdsStarted=!1,this._readyConnection=null,this._connecting=!1,this._generation=0,this._startingGeneration=null,this._savedHousehold=null,this._prefs=new cp(()=>this.hass),this._route=new fp(window,e=>this._onHashChange(e),()=>this._isPending()||!this._viewReady?``:dp({view:this._view})),this._arrivalStatus=null,this._seenPending=[],this._connected=!1,this._phone=!1,this._touch=!1,this._touchQuery=null,this._stopViewport=null,this._watchedBar=null,this._stopBarWatch=null,this._width=0,this._phoneQuery=null,this._resize=null,this._scanHandle=null,this._viewHydrated=!1,this._localize=hp(()=>this.hass),this._onNotifReady=()=>{this._connected&&this._notifSupported!==!1&&(this._notifGeneration++,this._notifUnsub?.(),this._notifUnsub=null,this._notifStarting=!1,this._startNotifications())},this._openNotifications=()=>{this._closeMenu({refocus:!1}),this._liveMessage=``,this._centerBaseline=new Set(this._notifications.map(e=>e.id)),this._centerOpen=!0},this._closeNotifications=()=>{this._centerOpen&&(this._centerOpen=!1,this._centerBaseline=null,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-notifications-bell]`)?.focus()))},this._markAllNotificationsRead=async()=>{let e=this._notifScope===`all`||!this._activeId?{all:!0}:{all:!0,configEntryId:this._activeId};await this._notifCall(()=>_l(this.hass,e))},this._refreshHouseholds=async()=>{if(!this._connected||!this.hass)return;if(!this._householdsStarted){if(this._connecting)return;this._connecting=!0;let e=this._activeId;try{await this._startHouseholds()}finally{this._connecting=!1}this._connected&&e===null&&this._activeId!==null&&this._showHousehold(this._activeId);return}let e=null;try{e=await ul(this.hass)}catch{return}this._connected&&e&&(this._applyHouseholds(e),await this._subscribeHouseholds())},this._onVisibilityChange=()=>{document.visibilityState===`visible`&&(this._refreshHouseholds(),this._startNotifications())},this._onPhoneChange=e=>{this._phone=e.matches},this._onTouchChange=e=>{this._touch=e.matches},this._onHouseholds=e=>{this._connected&&this._applyHouseholds(e)},this._switchHousehold=e=>{if(e===this._activeId||!nu(this._households,e))return;this._savedHousehold=e;let t=this._households.some(t=>t.config_entry_id===e&&t.setup_pending===!0);this._seenPending=au(this._households,t?[...this._seenPending,e]:this._seenPending),this._prefs.save({household:e,seen:this._seenPending}),this._showHousehold(e)},this._onFilterChange=e=>{let{search:t,filters:n}=e.detail.value,r=e=>{let t=n[e];return(Array.isArray(t)?t[0]:t)??``};this._search=t;let i=n.status;this._filterStatus=Array.isArray(i)?i:i?[i]:[],this._filterLocation=r(`location`),this._filterCategory=r(`category`),this._filterReadiness=r(`readiness`),this._persistViewState()},this._onTabKeyDown=e=>{let t=Array.from(this.shadowRoot?.querySelectorAll(`.nav-tab`)??[]),n=t.indexOf(e.composedPath()[0]);if(n<0)return;let r=getComputedStyle(this).direction===`rtl`,i=e.key===`ArrowRight`?n+(r?-1:1):e.key===`ArrowLeft`?n+(r?1:-1):e.key===`Home`?0:e.key===`End`?t.length-1:null;i!=null&&(e.preventDefault(),t[(i+t.length)%t.length]?.focus())},this._onDocumentClick=e=>{if(!this._menu)return;let t=this.shadowRoot?.querySelector(this._menuParts(this._menu).wrap);t&&e.composedPath().includes(t)||this._closeMenu({refocus:!1})},this._onMenuKeyDown=e=>{if(e.key!==`ArrowDown`&&e.key!==`ArrowUp`)return;let t=this._menuItems();t.length&&(e.preventDefault(),t[(t.indexOf(this.shadowRoot?.activeElement)+(e.key===`ArrowDown`?1:-1)+t.length)%t.length].focus())},this._closeHousehold=()=>{let e=this._householdModal;e&&(this._householdModal=null,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="${e}"]`)?.focus()))},this._openReadiness=()=>{this._readinessOpen=!0},this._closeReadiness=()=>{this._readinessOpen=!1,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="readiness"]`)?.focus())},this._openCompleteness=()=>{this._completenessOpen=!0},this._closeCompleteness=()=>{this._completenessOpen=!1,this.updateComplete.then(()=>this.shadowRoot?.querySelector(`[data-stat="completeness"]`)?.focus())},this._closeWizard=()=>{this._wizardOpen=!1},this._onWizardDone=e=>{let{mode:t,result:n}=e.detail,r=e.target?.configEntryId??null;r===this._activeId&&(t===`add`?(this._wizardOpen=!1,n&&this._setTemplateNotice(this._t(`template.added_result`,{added:n.added_count,skipped:n.skipped_count}))):(this._households=this._households.map(e=>e.config_entry_id===r?{...e,setup_pending:!1}:e),n&&this._setTemplateNotice(this._t(`template.added_result`,{added:n.added_count,skipped:n.skipped_count}))))},this._openAdd=()=>{this._canWrite()&&(this._editing=null,this._form=this._blankForm(),this._fieldErrors={},this._error=``,this._barcodeError=``,this._dialogOpen=!0)},this._openEdit=e=>{this._editing=e;let t=rr.includes(e.unit)?e.unit:`piece`,n=e.contents_per_unit,r=e.contents_unit||``,i=e.calories_per_content;n==null&&e.liters_per_unit!=null&&(n=e.liters_per_unit,r=`liter`),i==null&&e.calories_per_unit!=null&&n==null&&(n=1,r||=`gram`,i=e.calories_per_unit),this._form={name:e.name,quantity:String(e.quantity),desired_quantity:String(e.desired_quantity),unit:t,location:e.location,category:e.category,priority:e.priority,notes:e.notes||``,barcode:e.barcode||``,expiry_date:e.expiry_date||``,contents_per_unit:n==null?``:String(n),contents_unit:r,calories_per_content:i==null?``:String(i)},this._fieldErrors={},this._error=``,this._barcodeError=``,this._dialogOpen=!0},this._closeDialog=()=>{this._abortScan(),this._dialogOpen=!1,this._fieldErrors={},this._error=``,this._barcodeError=``},this._onWindowKeyDown=e=>{e.key===`Escape`&&this._menu&&(e.preventDefault(),this._closeMenu())}}connectedCallback(){super.connectedCallback(),this._connected=!0,_0(),window.addEventListener(`keydown`,this._onWindowKeyDown),document.addEventListener(`visibilitychange`,this._onVisibilityChange),this._watchLayout(),this._startRouting(),this._connect()}disconnectedCallback(){super.disconnectedCallback(),this._connected=!1,window.removeEventListener(`keydown`,this._onWindowKeyDown),document.removeEventListener(`visibilitychange`,this._onVisibilityChange),this._stopWatchingReconnect(),this._stopNotifications(),this._centerOpen=!1,this._stopWatchingLayout(),this._stopBarWatch?.(),this._stopBarWatch=null,this._watchedBar=null,document.removeEventListener(`click`,this._onDocumentClick),this._route.stop(),this._abortScan(),this._setTemplateNotice(``),this._stopInventory(),this._unsubHouseholds?.(),this._unsubHouseholds=null,this._householdsStarted=!1}willUpdate(e){e.has(`hass`)&&this.hass&&(il(this,this.hass.themes),ua({language:this.hass.language})),this._menu===`nav`&&(!this._phone||this._isPending())&&(this._menu=null),this._menu!==`more`||this._phone&&this._view===`inventory`||(this._menu=null)}updated(e){let t=this.shadowRoot?.querySelector(`hpu-filter-bar`)??null;(t!==this._watchedBar||e.has(`_touch`))&&(this._stopBarWatch?.(),this._watchedBar=t,this._stopBarWatch=t?fu(t,()=>this._touch,e=>this._filterPlaceholder(e)):null);let n=this._stopBarWatch;t&&n?.refresh&&t.updateComplete?.then(n.refresh),e.has(`hass`)&&this.hass&&!this._unsub&&this._connected&&this._connect(),(e.has(`_view`)||e.has(`_households`)||e.has(`_viewReady`))&&this._syncHash()}async _connect(){if(!(!this.hass||this._unsub||this._connecting||this._startingGeneration!==null)){this._connecting=!0;try{await this._startHouseholds(),this._connected&&this._startNotifications(),this._connected&&!this._unsub&&await this._startInventory()}finally{this._connecting=!1}}}async _startNotifications(){if(this._notifSupported===!1||this._notifUnsub||this._notifStarting||!this.hass)return;this._notifStarting=!0;let e=++this._notifGeneration;try{let t=await gl(this.hass,t=>{e===this._notifGeneration&&this._applyNotifications(t)});if(e!==this._notifGeneration||!this._connected){t();return}this._notifUnsub=t;let n=this.hass.connection;!this._notifConnection&&n?.addEventListener&&(n.addEventListener(`ready`,this._onNotifReady),this._notifConnection=n)}catch(t){e===this._notifGeneration&&hl(t)&&(this._notifSupported=!1,this._notifications=[])}finally{this._notifStarting=!1}}_stopNotifications(){this._notifGeneration++,this._notifStarting=!1,this._notifUnsub?.(),this._notifUnsub=null,this._notifConnection?.removeEventListener?.(`ready`,this._onNotifReady),this._notifConnection=null,this._notifSeen=null,this._liveMessage=``}_applyNotifications(e){let t=gg(e);if(!t)return;this._notifSupported=!0;let n=this._notifSeen;this._notifications=t.notifications;let r=f_(e_(t.notifications,`household`,this._activeId));if(n){let e=0;for(let t of r)n.has(t)||e++;e>0&&(this._liveMessage=this._t(e===1?`notifications.live_new_one`:`notifications.live_new_other`,{count:e}))}this._notifSeen=r}_bellCount(){return n_(e_(this._notifications,`household`,this._activeId))}_setNotifScope(e){this._notifScope=e}async _notifCall(e){try{await e()}catch(e){if(e?.code===`not_found`||hl(e))return;this._toast(P(e),`danger`)}}async _markNotificationRead(e){_g(e)&&await this._notifCall(()=>_l(this.hass,{ids:[e.id]}))}async _dismissNotification(e){await this._notifCall(()=>eu(this.hass,[e.id]))}_runNotificationAction(e,t){if(t.kind===`open_link`)return;let n=e.config_entry_id;if(n&&n!==this._activeId){if(!nu(this._households,n)){this._toast(this._t(`notifications.household_gone`),`danger`);return}this._switchHousehold(n)}this._markNotificationRead(e),this._centerOpen=!1,t.kind===`open_inventory`?this._goTo({view:`inventory`,status:t.status}):this._isPending()||(t.dialog===`readiness`?this._openReadiness():this._openCompleteness())}async _startHouseholds(){if(this._householdsStarted)return;let e=null;try{e=await ul(this.hass)}catch{e=null}if(this._connected){if(e?.length){let t=await this._prefs.load();this._savedHousehold=t.household,this._households=e;let n=this._activeId?null:iu(e,t.seen);this._seenPending=ou(e,t.seen),n?(this._savedHousehold=n,this._activeId=n,this._prefs.save({household:n,seen:this._seenPending})):(this._activeId=ru(e,this._savedHousehold,this._activeId),this._seenPending.length!==t.seen.length&&this._prefs.save({household:t.household,seen:this._seenPending})),om(tu(e)),this._householdsStarted=!0,this._watchReconnect(),await this._subscribeHouseholds()}else await this._prefs.load();this._resolveInitialView(np(this._prefs.current.view,{pending:!1,canWrite:this._canWrite()})),this._restoreViewState()}}async _subscribeHouseholds(){if(!this._unsubHouseholds&&this._connected)try{let e=await dl(this.hass,this._onHouseholds);if(!this._connected||this._unsubHouseholds){e();return}this._unsubHouseholds=e}catch{}}_watchLayout(){this._phoneQuery=window.matchMedia?.(`(max-width: 720px)`)??null,this._phone=this._phoneQuery?.matches??!1,this._phoneQuery?.addEventListener?.(`change`,this._onPhoneChange),this._touchQuery=window.matchMedia?.(`(pointer: coarse), (hover: none), (max-width: 720px)`)??null,this._touch=this._touchQuery?.matches??!1,this._touchQuery?.addEventListener?.(`change`,this._onTouchChange),this._stopViewport=rd(),typeof ResizeObserver<`u`&&(this._resize=new ResizeObserver(e=>{this._width=Math.round(e[e.length-1]?.contentRect.width??0)}),this._resize.observe(this))}_stopWatchingLayout(){this._phoneQuery?.removeEventListener?.(`change`,this._onPhoneChange),this._phoneQuery=null,this._touchQuery?.removeEventListener?.(`change`,this._onTouchChange),this._touchQuery=null,this._stopViewport?.(),this._stopViewport=null,this._resize?.disconnect(),this._resize=null}_watchReconnect(){this._stopWatchingReconnect();let e=this.hass?.connection;e?.addEventListener&&(e.addEventListener(`ready`,this._refreshHouseholds),this._readyConnection=e)}_stopWatchingReconnect(){this._readyConnection?.removeEventListener?.(`ready`,this._refreshHouseholds),this._readyConnection=null}_applyHouseholds(e){if(!e.length||JSON.stringify(e)===JSON.stringify(this._households))return;let t=this._households.find(e=>e.config_entry_id===this._activeId)?.loaded;this._households=e;let n=ru(e,this._savedHousehold,this._activeId);if(n!==this._activeId){this._showHousehold(n);return}let r=e.find(e=>e.config_entry_id===n)?.loaded;t===!1&&r!==!1&&(this._stopInventory(),this._startInventory())}async _startInventory(){this._unsub?.(),this._unsub=null;let e=++this._generation;this._startingGeneration=e;let t=this._activeId;try{let n=await ol(this.hass,t);if(e!==this._generation)return;this._settings=n;let r=await sl(this.hass,t=>{e===this._generation&&this._applySnapshot(t)},t);if(e!==this._generation){r();return}this._unsub=r,this._error=``}catch(t){e===this._generation&&(this._error=P(t))}finally{this._startingGeneration===e&&(this._startingGeneration=null)}}_stopInventory(){this._generation++,this._startingGeneration=null,this._unsub?.(),this._unsub=null,this._snapshot=null,this._settings=null,this._pendingRemoveIds=[]}_showHousehold(e){this._closeOverlaysForSwitch(),this._stopInventory(),this._activeId=e,this._restoreViewState(),this._startInventory()}_closeOverlaysForSwitch(){this._closeMenu({refocus:!1}),this._abortScan(),this._dialogOpen=!1,this._editing=null,this._fieldErrors={},this._barcodeError=``,this._completenessOpen=!1,this._readinessOpen=!1,this._householdModal=null,this._wizardOpen=!1,this._wizardSession++,this._setTemplateNotice(``),this._error=``}static{this._ALL_VIEWS=_f.map(e=>e.id)}_startRouting(){let t=up(this._route.hash,e._ALL_VIEWS);t&&this._applyRoute(t,{save:!1}),this._route.start()}_resolveInitialView(t){this._viewReady||up(this._route.hash,e._ALL_VIEWS)||(this._view=t??`dashboard`),this._viewReady=!0}_onHashChange(t){let n=up(t,e._ALL_VIEWS);n&&this._applyRoute(n,{save:!0})}_goTo(e){this._isPending()||(this._route.navigate(e),this._applyRoute(e,{save:!0}))}_applyRoute(e,t){let n=e.view!==this._view;this._view=e.view,this._viewReady=!0,this._closeMenu({refocus:!1}),e.status&&(this._arrivalStatus=e.status,this._viewHydrated&&this._applyArrivalStatus()),n&&t.save&&this._prefs.save({view:e.view})}_applyArrivalStatus(){let e=this._arrivalStatus;e&&(this._arrivalStatus=null,this._search=``,this._filterStatus=[e],this._filterLocation=``,this._filterCategory=``,this._filterReadiness=``,this._persistViewState(),this._isPending()||this._route.replace({view:`inventory`}))}_syncHash(){if(!this._viewReady||this._isPending()||this._arrivalStatus)return;let e=dp({view:this._view});this._route.hash!==e&&!this._route.hash.startsWith(`${e}?`)&&this._route.replace({view:this._view})}_openCallout(e){this._goTo({view:`inventory`,status:e.status})}_openInventory(){this._goTo({view:`inventory`})}_addItemsFromDashboard(){this._goTo({view:`inventory`}),this._openAdd()}_addFromTemplateFromDashboard(){this._goTo({view:`inventory`}),this._openWizard()}_serviceData(e){return this._activeId?{...e,config_entry_id:this._activeId}:e}_canWrite(){return this.hass?.user?.is_admin===!0}_viewKey(){return this._activeId??`default`}_restoreViewState(){let e=im.load(this._viewKey());this._search=e.search,this._filterStatus=e.filterStatus,this._filterLocation=e.filterLocation,this._filterCategory=e.filterCategory,this._filterReadiness=e.filterReadiness,this._sort=e.sort,this._viewHydrated=!0,this._applyArrivalStatus()}_persistViewState(){this._viewHydrated&&im.save(this._viewKey(),{search:this._search,filterStatus:this._filterStatus,filterLocation:this._filterLocation,filterCategory:this._filterCategory,filterReadiness:this._filterReadiness,sort:this._sort})}_applySnapshot(e){if(this._snapshot=e,e.settings&&(this._settings=e.settings),!this._pendingRemoveIds.length)return;let t=new Set(e.items.map(e=>e.id)),n=this._pendingRemoveIds.filter(e=>t.has(e));n.length!==this._pendingRemoveIds.length&&(this._pendingRemoveIds=n)}_isRemovePending(e){return this._pendingRemoveIds.includes(e)}get _assessment(){return this._snapshot?.assessment??{}}get _bucketCounts(){let e=this._snapshot?.buckets;return{expired:e?.expired.length??0,urgent:e?.within_urgent.length??0,expiring_soon:e?.within_expiring.length??0,expiring:(e?.within_urgent.length??0)+(e?.within_expiring.length??0),low_stock:e?.low_stock.length??0}}_readinessKind(e){return tf(e,this._settings)}get _items(){return mf(this._snapshot?.items??[],this._snapshot?.buckets,this._settings,{search:this._search,filterStatus:this._filterStatus,filterLocation:this._filterLocation,filterCategory:this._filterCategory,filterReadiness:this._filterReadiness,sort:this._sort})}_itemStatus(e){return pf(e,this._snapshot?.buckets)}_t(e,t){return this._localize(e,t)}_statusLabel(e){return gp(this._localize,e)}_filterPlaceholder(e){if(e===this._t(`field.location`))return this._t(`filter.all_location`);if(e===this._t(`field.category`))return this._t(`filter.all_category`)}_filterDefs(){let e=this._bucketCounts,t=hf(this._settings?.locations??[]),n=hf(this._settings?.categories??[]),r=e=>e.map(e=>({value:e,label:e}));return[{key:`status`,label:this._t(`filter.status_label`),multiple:!0,options:[{value:`expired`,label:this._t(`status.expired`),count:e.expired},{value:`urgent`,label:this._t(`filter.status_urgent`),count:e.urgent},{value:`expiring_soon`,label:this._t(`filter.status_expiring_soon`),count:e.expiring_soon},{value:`expiring`,label:this._t(`filter.status_expiring_all`),count:e.expiring},{value:`low_stock`,label:this._t(`status.low`),count:e.low_stock}]},{key:`location`,label:this._t(`field.location`),type:`select`,searchable:du({touch:this._touch,options:t.length}),searchMode:`list`,options:r(t)},{key:`category`,label:this._t(`field.category`),type:`select`,searchable:du({touch:this._touch,options:n.length}),searchMode:`list`,options:r(n)},{key:`readiness`,label:this._t(`filter.readiness_label`),options:[{value:`water`,label:this._t(`filter.readiness_water`)},{value:`food`,label:this._t(`filter.readiness_food`)},{value:`pet_food`,label:this._t(`filter.readiness_pet_food`)},{value:`none`,label:this._t(`filter.readiness_none`)}]}]}get _filterValue(){let e={};return this._filterStatus.length&&(e.status=this._filterStatus),this._filterLocation&&(e.location=this._filterLocation),this._filterCategory&&(e.category=this._filterCategory),this._filterReadiness&&(e.readiness=this._filterReadiness),{search:this._search,filters:e}}_pct(e){return e==null||Number.isNaN(Number(e))?`—`:`${Math.round(Number(e))}%`}_completenessPercent(){let e=this._snapshot?.completeness?.overall_percent;return e==null||Number.isNaN(Number(e))?null:Number(e)}_formatHours(e){if(e==null||Number.isNaN(Number(e)))return`—`;let t=Math.max(0,Math.round(Number(e)));return t<48?`${t}h`:`${Math.round(t/24)}d`}_formatAmount(e,t){if(e==null||Number.isNaN(Number(e)))return`—`;let n=Number(e);return`${Math.abs(n-Math.round(n))<.05?Math.round(n):Math.round(n*10)/10} ${t}`}_durationHours(){return this._assessment.duration_hours??this._settings?.duration_hours??72}_cardTone(e){let t=sm(e,this._durationHours());return t===`ok`?`success`:t===`warn`?`warning`:t===`bad`?`danger`:`primary`}_completenessTone(e){return e<20?`danger`:e>90?`success`:`warning`}_detailTone(e){let t=sm(e,this._durationHours());return t===`bad`?`danger`:t===`warn`?`warning`:void 0}_formatDate(e){if(!e)return`—`;let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e.trim());if(!t)return e;let n=new Date(Number(t[1]),Number(t[2])-1,Number(t[3]));if(Number.isNaN(n.getTime()))return e;let r=this.hass?.locale,i=r?.language||this.hass?.language||navigator.language||`en`,a=r?.date_format??`language`,o=new Intl.DateTimeFormat(a===`system`?void 0:i,{year:`numeric`,month:`numeric`,day:`numeric`});if(a===`language`||a===`system`)return o.format(n);let s=o.formatToParts(n),c=s.find(e=>e.type===`literal`)?.value??`/`,l=s.find(e=>e.type===`day`)?.value??``,u=s.find(e=>e.type===`month`)?.value??``,d=s.find(e=>e.type===`year`)?.value??``,f=s[s.length-1],p=f?.type===`literal`?f.value:``;return a===`DMY`?`${l}${c}${u}${c}${d}${p}`:a===`MDY`?`${u}${c}${l}${c}${d}${p}`:`${d}${c}${u}${c}${l}${p}`}_optionList(e,t){return hf(e,t)}_runInventoryAction(e){switch(e){case`scan`:this._scanFromPanel();break;case`add_from_template`:this._openWizard();break;case`push_restock`:this._pushRestock();break;case`add_item`:this._openAdd()}}_inventoryActionLabel(e){return this._t(`action.${e}`)}get _actions(){return gf({canWrite:this._canWrite(),phone:this._phone,hasRestockList:!!this._settings?.todo_entity_id})}_renderInventoryActions(){let{buttons:e,menu:t}=this._actions;return!e.length&&!t.length?v:g`
      <div class="inventory-actions ${this._phone?`phone`:``}" role="group" aria-label=${this._t(`inventory.actions`)}>
        ${e.map(e=>this._mdButton(this._inventoryActionLabel(e),{variant:e===`add_item`?`filled`:`outlined`,disabled:e===`scan`&&this._scanning,onClick:()=>this._runInventoryAction(e)}))}
        ${t.length?this._renderMoreMenu(t):v}
      </div>
    `}_renderMoreMenu(e){return g`
      <div class="more">
        <hpu-icon-button class="more-btn"
          path=${un}
          label=${this._t(`action.more`)}
          haspopup="menu"
          expanded=${this._menu===`more`?`true`:`false`}
          @hpu-click=${()=>this._toggleMenu(`more`)}
        ></hpu-icon-button>
        ${this._menu===`more`?g`
              <div
                class="more-menu"
                role="menu"
                @keydown=${this._onMenuKeyDown}
              >
                ${e.map(e=>g`
                    <button
                      type="button"
                      class="more-item"
                      role="menuitem"
                      ?disabled=${e===`scan`&&this._scanning}
                      @click=${()=>{this._closeMenu(),this._runInventoryAction(e)}}
                    >
                      ${this._inventoryActionLabel(e)}
                    </button>
                  `)}
              </div>
            `:v}
      </div>
    `}_destinations(){return tp({pending:this._isPending(),canWrite:this._canWrite()})}_renderNavigation(){let e=this._destinations();return e.length?this._phone?this._renderNavMenu(e):this._renderNavTabs(e):v}_onNavClick(e,t){e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.preventDefault(),this._closeMenu({refocus:!1}),this._goTo({view:t}))}_renderNavTabs(e){return g`
      <nav class="nav-tabs" aria-label=${this._t(`nav.label`)} @keydown=${this._onTabKeyDown}>
        ${e.map(e=>g`
            <a
              class="nav-tab"
              href=${dp({view:e.id})}
              data-nav=${e.id}
              aria-current=${this._view===e.id?`page`:v}
              @click=${t=>this._onNavClick(t,e.id)}
            >
              <hpu-icon class="nav-icon" .path=${e.icon}></hpu-icon>
              <span class="nav-label">${this._t(e.labelKey)}</span>
            </a>
          `)}
      </nav>
    `}_renderNavMenu(e){let t=e.find(e=>e.id===this._view)??e[0],n=this._menu===`nav`;return g`
      <nav class="nav-menu-wrap" aria-label=${this._t(`nav.label`)}>
        <button
          type="button"
          class="nav-btn"
          aria-haspopup="menu"
          aria-expanded=${n?`true`:`false`}
          aria-label=${this._t(`nav.current`,{page:this._t(t.labelKey)})}
          @click=${()=>this._toggleMenu(`nav`)}
        >
          <hpu-icon class="nav-icon" .path=${t.icon}></hpu-icon>
          <span class="nav-label">${this._t(t.labelKey)}</span>
          <hpu-icon class="nav-caret" .path=${_n}></hpu-icon>
        </button>
        ${n?g`
              <div class="nav-menu" role="menu" @keydown=${this._onMenuKeyDown}>
                ${e.map(e=>g`
                    <a
                      class="nav-item"
                      role="menuitem"
                      href=${dp({view:e.id})}
                      data-nav=${e.id}
                      aria-current=${e.id===this._view?`page`:v}
                      @click=${t=>this._onNavClick(t,e.id)}
                    >
                      <hpu-icon class="nav-icon" .path=${e.icon}></hpu-icon>
                      <span>${this._t(e.labelKey)}</span>
                    </a>
                  `)}
              </div>
            `:v}
      </nav>
    `}_menuParts(e){return e===`nav`?{wrap:`.nav-menu-wrap`,trigger:`.nav-btn`,items:`.nav-menu [role="menuitem"]`}:{wrap:`.more`,trigger:`.more-btn`,items:`.more-menu [role="menuitem"]:not([disabled])`}}_toggleMenu(e){this._menu===e?this._closeMenu():(this._menu&&this._closeMenu({refocus:!1}),this._menu=e,document.addEventListener(`click`,this._onDocumentClick),this.updateComplete.then(()=>this._menuItems()[0]?.focus()))}_closeMenu(e={refocus:!0}){let t=this._menu;t&&(this._menu=null,document.removeEventListener(`click`,this._onDocumentClick),e.refocus!==!1&&this.updateComplete.then(()=>this.shadowRoot?.querySelector(this._menuParts(t).trigger)?.focus()))}_menuItems(){return this._menu?Array.from(this.shadowRoot?.querySelectorAll(this._menuParts(this._menu).items)??[]):[]}_mdButton(e,t){let n=t.variant??`outlined`,r=n===`danger-text`;return g`
      <hpu-button
        variant=${r?`text`:n}
        tone=${r?`danger`:`primary`}
        ?disabled=${t.disabled??!1}
        @hpu-click=${t.onClick}
        >${e}</hpu-button
      >
    `}render(){let e=this._items,t=this._isPending(),n=this.hass?.themes?.darkMode===!0,r=n?p0:d0,i=n?`${p0} 1x, ${m0} 2x`:`${d0} 1x, ${f0} 2x`,a=e=>g`<img
      slot=${e?`brand`:v}
      class="brand-logo"
      src=${r}
      srcset=${i}
      alt="Ready Home"
    />`,o=e=>dd({households:this._households,activeId:this._activeId,language:this.hass?.language??`en`,t:(e,t)=>this._t(e,t),onChange:this._switchHousehold,compact:e,native:this._touch}),s=this._households.length>=2&&ld({phone:this._phone,destinations:this._destinations().length,width:this._width})===`header`;return g`
      <div class="page">
        <hpu-page
          heading="Ready Home"
          width="full"
          ?narrow=${this.narrow}
        >
          ${s?g`<span slot="brand" class="brand">${a(!1)}${o(!0)}</span>`:a(!0)}
          <div slot="toolbar" class="header-end">
            ${this._phone?h_(this):v} ${this._renderNavigation()} ${this._phone?v:h_(this)}
          </div>

          ${s?v:o(!1)}

          ${t?this._renderPending():this._viewReady?this._view===`inventory`?this._renderInventory(e):c1(this):v}
        </hpu-page>
      </div>

      <div class="overlays"></div>
      ${this._centerOpen&&this._notifSupported?n1(this):v}
      ${this._dialogOpen?n0(this):v}
      ${this._completenessOpen?um(this):v}
      ${this._readinessOpen?lm(this):v}
      ${this._householdModal?p1(this,this._householdModal):v}
      ${this._wizardOpen&&!t?g`<ready-home-wizard
            .hass=${this.hass}
            .configEntryId=${this._activeId}
            .prefill=${this._settings}
            mode="add"
            modal
            data-session=${this._wizardSession}
            @wizard-done=${this._onWizardDone}
            @wizard-close=${this._closeWizard}
          ></ready-home-wizard>`:v}
    `}_renderInventory(e){return g`
      <section class="inventory" data-view="inventory">
        ${this._phone?this._renderInventoryActions():v}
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
            ${lu({touch:this._touch,className:`sort`,hideLabel:!0,label:this._t(`filter.sort`),options:tm.map(e=>({value:e,label:`${this._t(`filter.sort`)}: ${this._t(`filter.sort_${e}`)}`})),value:this._sort,searchable:!1,onChange:e=>{this._sort=e,this._persistViewState()}})}
            ${this._phone?v:this._renderInventoryActions()}
          </div>
          <div class="inventory-meta">
            <span class="item-count"
              >${e.length}/${this._snapshot?.items.length??0}</span
            >
          </div>
        </div>

        ${this._templateNotice?g`<div class="field-hint" role="status">${this._templateNotice}</div>`:v}
        ${this._error?g`<div class="error" role="alert">${this._error}</div>`:v}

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
    `}_renderPending(){return this._canWrite()?si(`${this._activeId}:${this._wizardSession}`,g`<ready-home-wizard
        .hass=${this.hass}
        .configEntryId=${this._activeId}
        mode="first"
        @wizard-done=${this._onWizardDone}
      ></ready-home-wizard>`):a0(this)}_renderEmpty(){return g`
      <div slot="empty" class="empty">
        No items match.
        ${this._canWrite()?g`
              <div class="empty-actions">
                ${this._mdButton(`Scan`,{variant:`outlined`,disabled:this._scanning,onClick:()=>void this._scanFromPanel()})}
                ${this._mdButton(`Add an item`,{variant:`text`,onClick:this._openAdd})}
              </div>
            `:v}
      </div>
    `}_qtyText(e){let t=e.desired_quantity?` / ${e.desired_quantity}`:``;return`${e.quantity}${t} ${e.unit}`}_renderMeasure(e){return uf(e,this._readinessKind(e.category))}_contentsToLiters(e,t){return of(e,t)}_formatMeasureNumber(e){let t=Number(e);return Number.isNaN(t)?`—`:Math.abs(t-Math.round(t))<.05?String(Math.round(t)):String(Math.round(t*100)/100)}_contentsUnitLabel(e){return or(e||`unit`)}_formTotalContents(){let e=this._parseDecimal(this._form.quantity||`0`),t=this._parseDecimal(this._form.contents_per_unit||``);return!this._form.contents_per_unit||Number.isNaN(t)?null:e*t}_formTotalCalories(){let e=this._formTotalContents(),t=this._parseDecimal(this._form.calories_per_content||``);return e==null||!this._form.calories_per_content||Number.isNaN(t)?null:e*t}_formTotalLiters(){let e=this._formTotalContents();return e==null||!this._form.contents_unit?null:this._contentsToLiters(e,this._form.contents_unit)}_validateForm(){let e=this._form,t={};(e.name||``).trim()||(t.name=`Name is required`),(e.location||``).trim()||(t.location=`Location is required`),(e.category||``).trim()||(t.category=`Category is required`);let n=this._parseDecimal(e.quantity);(e.quantity===``||Number.isNaN(n)||n<0)&&(t.quantity=`Enter a valid quantity`);let r=(e.desired_quantity||``).trim();return r!==``&&Number.isNaN(this._parseDecimal(r))&&(t.desired_quantity=`Enter a valid quantity`),(e.unit||``).trim()||(t.unit=`Unit is required`),Object.assign(t,df(this._formReadiness(),{contents_per_unit:e.contents_per_unit||``,contents_unit:e.contents_unit||``,calories_per_content:e.calories_per_content||``})),t}_renderStatusBadge(e){return e?g`<hpu-badge tone=${e===`expired`?`danger`:e===`low`?`info`:`warning`} size="sm"
      >${this._statusLabel(e)}</hpu-badge
    >`:null}_openHousehold(e){this._householdModal=e}_columns(){let e=this._canWrite();return[{key:`name`,label:`Name`,primary:!0},{key:`status`,label:`Status`,nowrap:!0,render:e=>this._renderStatusBadge(this._itemStatus(e))},{key:`quantity`,label:`Quantity`,nowrap:!0,render:e=>this._qtyText(e)},{key:`measure`,label:`L / kcal`,render:e=>this._renderMeasure(e)||null},{key:`location`,label:`Location`,render:e=>e.location||null},{key:`category`,label:`Category`,render:e=>e.category||null},{key:`expiry_date`,label:`Expiry`,nowrap:!0,render:e=>e.expiry_date?this._formatDate(e.expiry_date):null},{key:`actions`,label:`Actions`,align:`end`,nowrap:!0,render:t=>g`
          ${this._mdButton(e?`Edit`:`View`,{variant:`outlined`,onClick:()=>this._openEdit(t)})}
          ${e?this._mdButton(`Remove`,{variant:`danger-text`,disabled:this._isRemovePending(t.id),onClick:()=>void this._remove(t)}):v}
        `}]}_formReadiness(){return this._readinessKind(this._form.category||``)}_showCaloriesField(){return nf(this._formReadiness())}_onField(e){return t=>{let n=t.detail.value;if(this._form={...this._form,[e]:n},e===`barcode`&&this._barcodeError&&(this._barcodeError=``),this._fieldErrors[e]){let t={...this._fieldErrors};delete t[e],this._fieldErrors=t}}}_parseDecimal(e){return Y(e)}_blankForm(){return{name:``,quantity:`1`,desired_quantity:`0`,unit:`piece`,location:``,category:``,priority:`important`,notes:``,barcode:``,expiry_date:``,contents_per_unit:``,contents_unit:``,calories_per_content:``}}_openWizard(){this.hass&&this._canWrite()&&!this._isPending()&&(this._error=``,this._setTemplateNotice(``),this._wizardOpen=!0)}_setTemplateNotice(e){this._templateNoticeTimer&&clearTimeout(this._templateNoticeTimer),this._templateNoticeTimer=null,this._templateNotice=e,e&&(this._templateNoticeTimer=setTimeout(()=>{this._templateNotice=``,this._templateNoticeTimer=null},h0))}_isPending(){return this._households.some(e=>e.config_entry_id===this._activeId&&e.setup_pending===!0)}async _pushRestock(){if(this.hass){this._error=``;try{await this.hass.callService(`ready_home`,`push_restock_list`,this._serviceData({})),this._toast(this._t(`toast.restock_pushed`),`success`)}catch(e){this._error=P(e),this._toast(this._error,`danger`)}}}_abortScan(){let e=this._scanHandle;this._scanHandle=null,e?.abort()}async _remove(e){if(this._canWrite()&&!this._isRemovePending(e.id)&&await sc({title:this._t(`confirm.remove_title`),message:this._t(`confirm.remove_message`,{name:e.name}),tone:`danger`,initialFocus:`confirm`,confirmLabel:this._t(`action.remove`),cancelLabel:this._t(`action.cancel`),host:this._overlayHost()})){this._pendingRemoveIds=[...this._pendingRemoveIds,e.id],this._error=``;try{await this.hass.callService(`ready_home`,`remove_item`,this._serviceData({item_id:e.id})),this._toast(this._t(`toast.removed`,{name:e.name}),`success`)}catch(t){this._pendingRemoveIds=this._pendingRemoveIds.filter(t=>t!==e.id),this._error=P(t),this._toast(this._error,`danger`)}}}_toast(e,t){rl({message:e,tone:t,host:this._overlayHost()})}_overlayHost(){return this.shadowRoot?.querySelector(`.overlays`)??void 0}async _save(){if(!this._canWrite())return;let e=this._validateForm();if(this._fieldErrors=e,Object.keys(e).length)return;let t=this._form,n=(t.name||``).trim(),r=this._formReadiness(),i={quantity:this._parseDecimal(t.quantity||`0`),desired_quantity:this._parseDecimal(t.desired_quantity||`0`),unit:t.unit||`piece`,location:t.location||``,category:t.category||``,priority:t.priority||`important`,barcode:t.barcode||``,notes:t.notes||``};t.expiry_date&&(i.expiry_date=t.expiry_date),Object.assign(i,ff(r,{contents_per_unit:t.contents_per_unit||``,contents_unit:t.contents_unit||``,calories_per_content:t.calories_per_content||``})),this._saving=!0,this._error=``;try{this._editing?await this.hass.callService(`ready_home`,`update_item`,this._serviceData({item_id:this._editing.id,new_name:n,...i})):await this.hass.callService(`ready_home`,`add_item`,this._serviceData({name:n,...i})),this._dialogOpen=!1,this._fieldErrors={},this._barcodeError=``,this._toast(this._t(`toast.saved`,{name:n}),`success`)}catch(e){this._error=P(e),this._toast(this._error,`danger`)}finally{this._saving=!1}}async _lookupBarcode(){if(!this._canWrite())return;let e=this._form.barcode?.trim();if(e){this._scanning=!0,this._barcodeError=``,this._error=``;try{let t=await cl(this.hass,e),n=this._settings?.food_categories?.[0]?.trim()||`Food`;this._form=gd(this._form,t,n)}catch(e){this._barcodeError=_d(e)?ef:`Barcode lookup failed: ${P(e)}`}finally{this._scanning=!1}}}async _scanFromPanel(){if(!this._canWrite())return;if(!md(this.hass)){this._openAdd(),this._barcodeError=this._t(`companion.scan_needed`);return}this._scanning=!0,this._error=``,this._barcodeError=``,this._abortScan();let e=hd(this.hass);this._scanHandle=e;try{let t=await e.done;if(this._scanHandle===e&&(this._scanHandle=null),!t)return;this._openAdd(),this._form={...this._form,barcode:t},this._scanning=!1,await this._lookupBarcode()}catch(t){this._scanHandle===e&&(this._scanHandle=null),this._openAdd(),this._barcodeError=`Camera scan failed: ${P(t)}`}finally{this._scanning=!1}}async _scanBarcode(){if(!this._canWrite())return;if(!md(this.hass)){this._barcodeError=this._t(`companion.scan_needed`);return}this._scanning=!0,this._barcodeError=``,this._error=``,this._abortScan();let e=hd(this.hass);this._scanHandle=e;try{let t=await e.done;if(this._scanHandle===e&&(this._scanHandle=null),!t)return;this._form={...this._form,barcode:t},this._scanning=!1,await this._lookupBarcode()}catch(t){this._scanHandle===e&&(this._scanHandle=null),this._barcodeError=`Camera scan failed: ${P(t)}`}finally{this._scanning=!1}}static{this.styles=ur}};Z([b({attribute:!1})],$.prototype,`hass`,void 0),Z([b({type:Boolean})],$.prototype,`narrow`,void 0),Z([b({attribute:!1})],$.prototype,`panel`,void 0),Z([x()],$.prototype,`_households`,void 0),Z([x()],$.prototype,`_activeId`,void 0),Z([x()],$.prototype,`_snapshot`,void 0),Z([x()],$.prototype,`_settings`,void 0),Z([x()],$.prototype,`_search`,void 0),Z([x()],$.prototype,`_filterStatus`,void 0),Z([x()],$.prototype,`_filterLocation`,void 0),Z([x()],$.prototype,`_filterCategory`,void 0),Z([x()],$.prototype,`_filterReadiness`,void 0),Z([x()],$.prototype,`_sort`,void 0),Z([x()],$.prototype,`_dialogOpen`,void 0),Z([x()],$.prototype,`_editing`,void 0),Z([x()],$.prototype,`_form`,void 0),Z([x()],$.prototype,`_error`,void 0),Z([x()],$.prototype,`_barcodeError`,void 0),Z([x()],$.prototype,`_fieldErrors`,void 0),Z([x()],$.prototype,`_saving`,void 0),Z([x()],$.prototype,`_scanning`,void 0),Z([x()],$.prototype,`_pendingRemoveIds`,void 0),Z([x()],$.prototype,`_completenessOpen`,void 0),Z([x()],$.prototype,`_menu`,void 0),Z([x()],$.prototype,`_view`,void 0),Z([x()],$.prototype,`_viewReady`,void 0),Z([x()],$.prototype,`_readinessOpen`,void 0),Z([x()],$.prototype,`_householdModal`,void 0),Z([x()],$.prototype,`_wizardOpen`,void 0),Z([x()],$.prototype,`_templateNotice`,void 0),Z([x()],$.prototype,`_notifications`,void 0),Z([x()],$.prototype,`_notifSupported`,void 0),Z([x()],$.prototype,`_centerOpen`,void 0),Z([x()],$.prototype,`_notifScope`,void 0),Z([x()],$.prototype,`_liveMessage`,void 0),Z([x()],$.prototype,`_phone`,void 0),Z([x()],$.prototype,`_touch`,void 0),Z([x()],$.prototype,`_width`,void 0);try{customElements.define(`ready-home-panel`,$)}catch{}
//# sourceMappingURL=ready-home-panel.js.map