/* Browser-only port of the project's allowlisted Python expression engine.
   No eval, Function, network access, or server-side history. */
(function (root) {
  "use strict";
  const MAX_LENGTH = 500, MAX_DIGITS = 4096, MAX_POWER = 10000;
  const math = (message) => { throw new Error(message); };
  const num = (x) => {
    const n = Number(x);
    if (!Number.isFinite(n)) math("result too large");
    return n;
  };
  const checked = (x) => {
    if (typeof x === "bigint") {
      if (String(x < 0n ? -x : x).length > MAX_DIGITS) math("result too large");
      return x;
    }
    if (typeof x !== "number" || !Number.isFinite(x)) math("math domain error or result too large");
    return x;
  };
  const integer = (v) => {
    if (typeof v === "bigint") {
      if (v < 0n) math("arguments must be non-negative integers");
      return v;
    }
    if (!Number.isSafeInteger(v) || v < 0) math("arguments must be non-negative integers");
    return BigInt(v);
  };
  const bounded = (v, cap=1000n) => {
    const i=integer(v);
    if (i > cap) math("argument too large");
    return i;
  };
  const factorial = (x) => {
    const n=bounded(x); let result=1n;
    for(let i=2n; i<=n; i++) result*=i;
    return checked(result);
  };
  const permutation=(n,r) => {
    n=bounded(n); r=bounded(r);
    if(r>n) return 0n;
    let p=1n; for(let i=0n;i<r;i++)p*=n-i;
    return checked(p);
  };
  const combination=(n,r) => {
    n=bounded(n);r=bounded(r);
    if(r>n)return 0n;
    if(r>n-r)r=n-r;
    let c=1n;for(let i=1n;i<=r;i++)c=c*(n-r+i)/i;
    return checked(c);
  };
  const gcd2=(a,b)=>{while(b!==0n){const t=b;b=a%b;a=t;}return a;};
  const gcd=(...xs)=>xs.map(integer).reduce(gcd2,0n);
  const lcm=(...xs)=>xs.map(integer).reduce((a,b)=>a===0n||b===0n?0n:checked(a/gcd2(a,b)*b),1n);
  const bothInt=(a,b)=>typeof a==="bigint"&&typeof b==="bigint";
  const add=(a,b)=>checked(bothInt(a,b)?a+b:num(a)+num(b));
  const sub=(a,b)=>checked(bothInt(a,b)?a-b:num(a)-num(b));
  const mul=(a,b)=>checked(bothInt(a,b)?a*b:num(a)*num(b));
  const zero=(x)=>x===0||x===0n;
  const divide=(a,b)=>{if(zero(b))math("division by zero");return checked(num(a)/num(b));};
  const floorDiv=(a,b)=>{
    if(zero(b))math("division by zero");
    if(!bothInt(a,b))return checked(Math.floor(num(a)/num(b)));
    let q=a/b, r=a%b;
    if(r!==0n && (a<0n)!==(b<0n))q-=1n;
    return q;
  };
  const modulo=(a,b)=>{
    if(zero(b))math("division by zero");
    let x=bothInt(a,b)?a%b:num(a)%num(b);
    if(!zero(x) && (x<0)!==(b<0)) x=add(x,b);
    return checked(x);
  };
  const power=(a,b)=>{
    const p=num(b);
    if(Math.abs(p)>MAX_POWER)math("exponent too large");
    if(bothInt(a,b)&&b>=0n) {
      if(a!==0n && a!==1n && a!==-1n) {
        const digits=String(a<0n?-a:a), leading=digits.slice(0,15);
        const log10=digits.length-leading.length+Math.log10(Number(leading));
        if(log10*p>MAX_DIGITS)math("result too large");
      }
      return checked(a**b);
    }
    if(zero(a)&&p<0)math("division by zero");
    return checked(Math.pow(num(a),p));
  };
  function funcs(mode) {
    const rad=x=>mode==="DEG"?num(x)*Math.PI/180:num(x);
    const deg=x=>mode==="DEG"?x*180/Math.PI:x;
    const unary=f=>x=>checked(f(num(x)));
    const binary=f=>(a,b)=>checked(f(num(a),num(b)));
    const trig=f=>x=>checked(f(rad(x)));
    const inv=f=>x=>checked(deg(f(num(x))));
    const rootFn=(x,n)=>{
      x=num(x);n=num(n);
      if(n===0)math("root degree cannot be 0");
      if(x<0 && Number.isInteger(n) && Math.abs(n)%2===1)return checked(-Math.pow(-x,1/n));
      if(x<0)math("even root of a negative number");
      return checked(Math.pow(x,1/n));
    };
    const round=(x,d=0)=>{
      x=num(x);d=num(d);
      if(!Number.isInteger(d)||Math.abs(d)>300)math("rounding precision out of range");
      const scale=10**d;
      if(!Number.isFinite(x*scale))return x;
      const s=x*scale, base=Math.floor(s);
      const rounded=s-base===.5 ? (base%2===0 ? base : base+1) : Math.round(s);
      return checked(rounded/scale);
    };
    const aggregate=(f,xs)=>{if(!xs.length)math("at least one argument required");return xs.reduce(f);};
    const definitions={
      sin:[1,1,trig(Math.sin)], cos:[1,1,trig(Math.cos)], tan:[1,1,trig(Math.tan)],
      asin:[1,1,inv(Math.asin)], acos:[1,1,inv(Math.acos)], atan:[1,1,inv(Math.atan)],
      atan2:[2,2,(y,x)=>deg(Math.atan2(num(y),num(x)))],
      sec:[1,1,x=>divide(1,Math.cos(rad(x)))], csc:[1,1,x=>divide(1,Math.sin(rad(x)))],
      cot:[1,1,x=>divide(1,Math.tan(rad(x)))],
      sinh:[1,1,unary(Math.sinh)], cosh:[1,1,unary(Math.cosh)], tanh:[1,1,unary(Math.tanh)],
      asinh:[1,1,unary(Math.asinh)], acosh:[1,1,unary(Math.acosh)], atanh:[1,1,unary(Math.atanh)],
      log:[1,1,unary(Math.log10)], log10:[1,1,unary(Math.log10)], ln:[1,1,unary(Math.log)],
      log2:[1,1,unary(Math.log2)], logb:[2,2,binary((x,b)=>Math.log(x)/Math.log(b))],
      exp:[1,1,unary(Math.exp)], pow:[2,2,power], sqrt:[1,1,unary(Math.sqrt)],
      cbrt:[1,1,unary(Math.cbrt)], root:[2,2,rootFn],
      abs:[1,1,x=>x<0?-x:x], floor:[1,1,x=>typeof x==="bigint"?x:Math.floor(x)],
      ceil:[1,1,x=>typeof x==="bigint"?x:Math.ceil(x)], round:[1,2,round],
      trunc:[1,1,x=>typeof x==="bigint"?x:Math.trunc(x)], sign:[1,1,x=>x>0?1:x<0?-1:0],
      mod:[2,2,(x,y)=>{if(zero(y))math("division by zero");return checked(num(x)%num(y));}],
      hypot:[1,100,(...xs)=>checked(Math.hypot(...xs.map(num)))],
      degrees:[1,1,x=>num(x)*180/Math.PI], radians:[1,1,x=>num(x)*Math.PI/180],
      factorial:[1,1,factorial], fact:[1,1,factorial], npr:[2,2,permutation], ncr:[2,2,combination],
      gcd:[0,100,gcd], lcm:[0,100,lcm],
      min:[1,100,(...xs)=>aggregate((a,b)=>a<b?a:b,xs)],
      max:[1,100,(...xs)=>aggregate((a,b)=>a>b?a:b,xs)],
      sum:[0,100,(...xs)=>xs.reduce(add,0n)]
    };
    return Object.assign(Object.create(null),definitions);
  }
  function lex(expression) {
    if(typeof expression!=="string" || !expression.trim()) math("Please enter an expression.");
    if(expression.length>MAX_LENGTH)math("Expression is too long (max 500 characters).");
    const input=expression.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/π/g,"pi").replace(/√/g,"sqrt");
    const out=[];
    let i=0;
    while(i<input.length){
      if(/\s/.test(input[i])){i++;continue;}
      const rest=input.slice(i);
      let m=rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
      if(m){out.push({kind:"num",value:m[0]});i+=m[0].length;continue;}
      m=rest.match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if(m){out.push({kind:"id",value:m[0].toLowerCase()});i+=m[0].length;continue;}
      if(rest.startsWith("**")||rest.startsWith("//")){
        out.push({kind:"op",value:rest.startsWith("**")?"^":"//"});i+=2;continue;
      }
      const c=input[i++];
      if("+-*/%^".includes(c))out.push({kind:"op",value:c});
      else if("(),!".includes(c))out.push({kind:c,value:c});
      else math("invalid character");
    }
    return out;
  }
  function calculate(expression, mode="DEG", ans=0, memory=0) {
    mode=String(mode).toUpperCase();
    if(mode!=="DEG"&&mode!=="RAD")math("angle_mode must be DEG or RAD.");
    const functions=funcs(mode);
    const constants=Object.assign(Object.create(null),{
      pi:Math.PI,e:Math.E,tau:2*Math.PI,phi:(1+Math.sqrt(5))/2,ans:num(ans),mem:num(memory)
    });
    const raw=lex(expression), tokens=[];
    for(const t of raw){
      const prev=tokens.at(-1);
      if(prev){
        const before=["num",")","!","id"].includes(prev.kind),after=["num","id","("].includes(t.kind);
        const call=prev.kind==="id"&&t.kind==="("&&!Object.hasOwn(constants,prev.value);
        if(before&&after&&!call){
          if(prev.kind==="num"&&t.kind==="num")math("syntax error");
          tokens.push({kind:"op",value:"*"});
        }
      }
      tokens.push(t);
    }
    tokens.push({kind:"end",value:""});
    let i=0;
    const take=()=>tokens[i++];
    const peek=()=>tokens[i]||{kind:"end",value:""};
    const expect=k=>{if(take().kind!==k)math("syntax error");};
    const precedence={"+":10,"-":10,"*":20,"/":20,"//":20,"%":20,"^":40};
    const bin={"+":add,"-":sub,"*":mul,"/":divide,"//":floorDiv,"%":modulo,"^":power};
    function parse(min=0,depth=0) {
      if(depth>150)math("expression nested too deeply");
      const t=take();
      let result;
      if(t.kind==="num")result=/^\d+$/.test(t.value)?BigInt(t.value):checked(Number(t.value));
      else if(t.kind==="op"&&(t.value==="+"||t.value==="-")){
        const arg=parse(30,depth+1);result=t.value==="-"?-arg:arg;
      } else if(t.kind==="(") {
        result=parse(0,depth+1);expect(")");
      } else if(t.kind==="id"){
        if(peek().kind==="("){
          const f=functions[t.value];
          if(!f)math("unknown function '"+t.value+"'");
          take();const args=[];
          if(peek().kind!==")"){
            while(true){args.push(parse(0,depth+1));if(peek().kind!==",")break;take();if(args.length>100)math("too many arguments");}
          }
          expect(")");
          if(args.length<f[0]||args.length>f[1])math("wrong number of arguments for "+t.value);
          result=checked(f[2](...args));
        }else if(Object.hasOwn(constants,t.value)) result=constants[t.value];
        else math("unknown name '"+t.value+"'");
      }else math("syntax error");
      while(true){
        const next=peek();
        if(next.kind==="!"&&50>=min){take();result=factorial(result);continue;}
        if(next.kind!=="op"||precedence[next.value]===undefined||precedence[next.value]<min)break;
        take();const p=precedence[next.value], right=parse(p+(next.value==="^"?0:1),depth+1);
        result=bin[next.value](result,right);
      }
      return checked(result);
    }
    const value=parse();
    if(peek().kind!=="end")math("syntax error");
    return value;
  }
  function format(v) {
    if(typeof v==="bigint"){
      const sign=v<0n?"-":"",digits=String(v<0n?-v:v);
      return digits.length<=15?sign+digits:sign+digits[0]+"."+digits.slice(1,11)+"e+"+(digits.length-1);
    }
    if(Math.abs(v)<1e-12)return "0";
    if(Number.isInteger(v)&&Math.abs(v)<1e15)return String(v);
    return Number(v.toPrecision(12)).toString();
  }
  const exported={calculate,format};
  if(typeof module==="object"&&module.exports)module.exports=exported;
  else root.PortfolioCalculator=exported;
})(typeof globalThis==="object"?globalThis:this);

