"use strict";
// Suggested scores for written explanations. Each rule corresponds to one visible rubric item.
const RUBRICS={
 Q48:[/列表.{0,8}(可变|能改|可改).{0,12}元组.{0,5}(不可|不能|只读)/,/集合.{0,9}(不重复|去重|唯一|无重复)/,/字典.{0,10}(键值|映射|key)/,/字符串.{0,5}(不可|不能|只读)/],
 Q49:[/sort(?!ed).{0,15}(原地|原列表|就地)/,/sort(?!ed).{0,24}none/,/sorted.{0,15}(可迭代|元组|序列)/,/sorted.{0,30}(新列表|不改变|不修改|副本)/],
 Q50:[/append.{0,10}(整体|单个|一个|一项)/,/extend.{0,12}(逐|多个|展开|依次|合并)/,/pop.{0,12}(删除|移除|弹出).{0,4}返回/],
 Q51:[/input.{0,10}(字符串|str)/,/eval.{0,10}(计算|求值|表达式)/,/print.{0,6}(输出|显示|打印)/,/sep.{0,9}(分隔|间隔).{0,10}end.{0,10}(末|尾|结|换行)/],
 Q52:[/普通除|浮点|真除|常规除/,/向下|负无穷|下取整|向负/,/余数|求余|取模/,/-2.{0,12}1/],
 Q80:[/for.{0,12}(遍历|迭代|已知|确定)/,/while.{0,12}(条件|未知|不定)/,/终止|结束|退出|死循环/],
 Q81:[/break.{0,10}(退出|跳出|结束|终止)/,/continue.{0,10}(跳过|下一轮|下一次)/,/pass.{0,10}(空|占位|不做)/],
 Q82:[/try.{0,12}(可能|尝试|执行|风险)/,/匹配.{0,15}except|except.{0,12}(匹配|处理|捕获)/,/无异常|没有异常|未发生|正常时/],
 Q116:[/def.{0,18}(调用|函数名|括号)/,/形参.{0,15}定义.{0,15}实参.{0,10}(传|调用)/,/return.{0,10}(返回|结束|结果)/],
 Q117:[/位置.{0,10}(位置|对应|顺序|匹配)/,/关键字.{0,8}(名|匹配)/,/默认.{0,14}(未传|预设|省略|不传|缺省)/,/\*args.{0,15}(元组|tuple)/,/\*\*kwargs.{0,15}(字典|dict)/],
 Q118:[/同一|共享|同个/,/修改.{0,6}(共享|元素|原|对象|列表)|原地/,/重新绑定|新列表|改指|重新赋/],
 Q119:[/局部.{0,10}(函数内|内部|范围内)/,/全局.{0,10}(函数外|外部|全程序|模块)/,/屏蔽|遮蔽|优先/,/global.{0,12}(修改|声明|绑定|全局)/],
 Q163:[/list.{0,10}(可变|不同类型|有序)/,/range.{0,10}(整数|范围|序列)/,/ndarray.{0,15}(多维|同质|同类型)/,/逐元素|按元素|向量化|数组运算/],
 Q164:[/\barray.{0,12}(已有|序列|列表|转换|转为)/,/arange.{0,25}(步长|step)/,/linspace.{0,25}(点数|个数|数量|num)/,/不含|不包含|左闭右开|不取/,],
 Q165:[/series.{0,12}(一维|索引)/,/dataframe.{0,12}(二维|行列)/,/字典|数组|列表/,/read_csv/],
 Q166:[/(^|[^i])loc.{0,10}标签/,/iloc.{0,10}(位置|整数)/,/(^|[^i])loc.{0,16}(包含|含末|闭区间|包含终点)/,/iloc.{0,18}(不含|不包|右开|不取)/],
 Q167:[/2行3列|两行三列|2[×*]3/,/(第?二行第?二列|第?2行第?2列|第?五个|第?5个)/,/title.*[xy]label|[xy]label.*title/,/grid.*legend|legend.*grid/],
 PYA31:[/li,?wu,?he/,/wu,?he,?li/,/稳定|先后不变|相对顺序|wu.{0,8}he前/,/共享|同一|浅拷贝|浅复制/],
 PYA32:[/2.{0,14}(空|没有|不执行|0次).{0,6}y/,/9.{0,9}2,3.{0,10}n/,/11.{0,10}2.{1,18}10.{0,10}y/,/for.{0,35}(break|耗尽|正常结束)|break.{0,25}else/],
 PYA33:[/20,30.{0,12}b,c/,/5,8.{0,5}6,9/,/v.{0,14}20.{0,10}b.{0,10}5/,/loc.{0,20}(含|闭).{0,10}iloc.{0,24}(不取|不含|不包|右开)/],
 PYB31:[/406,2,1.{0,6}40,8,2/,/4,8,3.{0,6}0,12,4/,/(各位和|数位和|数字之和|各位数字).{0,12}位数/,/小数|浮点|无法去|不再是/],
 PYB32:[/2,5,7,8/,/g.{0,9}\[2,5\]/,/新列表|局部|绑定|重新赋/,/extend\(\[7,8\]\)|x\[:\]=|x\+=\[7,8\]/],
 PYB33:[/subplot\(1,2,1\)|subplot\(121\)/,/legend\(\)/,/subplot\(1,2,2\)|subplot\(122\)/,/bar\(x,y\)/],
 PYC31:[/0,0,1.{0,6}1,0,1.{0,6}1,1,1/,/2,1,1.{0,6}2,1,2.{0,6}2,2,2.{0,6}3,2,2/,/\[b,c\]/,/去重|合并重复|不保存|不记录|不能统计|没有次数/],
 PYC32:[/a=4,b=2,args=\(\),kw=\{\}/,/a=4,b=5,args=\(6,7\)/,/kw=\{x:8\}/,/重复|冲突|两次|多次/],
 PYC33:[/1,0,3.{0,5}4,0,6/,/1,2,3.{0,5}4,5,6/,/5,0,9.{0,8}4,10/,/axis=0.{0,16}列.{0,12}axis=1.{0,16}行/],
 RA32:[/3.{0,14}\(\).{0,12}cut:1.{0,15}5/,/4.{0,10}3,5.{0,15}cut:2/,/14/,/重复|冲突|两次|多次/],
 RB31:[/3.{0,12}1,3\],\[2\]/,/4.{0,10}1,3\],\[2\],\[4\]/,/5.{0,20}1,3\],\[5\]/,/浅复制|浅拷贝|内层.{0,8}共享|共享.{0,8}内层/]
};
function estimate(q,v){
 const a=String(v||"").slice(0,8000).normalize("NFKC").toLowerCase().replace(/[\s"'“”‘’]/g,"").replace(/[、，]/g,",").replace(/−/g,"-");
 return RUBRICS[q.id].map(rule=>rule.test(a));
}
function normCode(x){
 return String(x??"").trim().replace(/，/g,",").replace(/：/g,":").replace(/（/g,"(").replace(/）/g,")").replace(/[‘’]/g,"'").replace(/[“”]/g,'"')
   .replace(/"([^"]*)"|'([^']*)'|(\s+)/g,(m,a,b,w,i,s)=>w?(/[\w]/.test(s[i-1]||"")&&/[\w]/.test(s[i+m.length]||"")?" ":""):"'"+(a??b)+"'");
}
function normOutput(x){
 return String(x??"").replace(/\r\n?/g,"\n").trim().split("\n").map(l=>l.trim().replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g," ").replace(/\s*,\s*/g,",").replace(/([[(])\s+/g,"$1").replace(/\s+([\])])/g,"$1").replace(/"([^"]*)"/g,"'$1'")).join("\n");
}
function blankHits(q,v){
 function matches(x,i){
   const t=normCode(v?.[i]),key=normCode(x);
   if(!t)return false;
   if(t===key)return true;
   if(q.id==="Q102")return /^lambda ([a-zA-Z_]\w*):\1\[(1|-1)\]$/.test(t);
   if(q.id==="Q67"&&["0==i%2","i%2<1","not(i%2)","i%2!=1"].includes(t))return true;
   if(q.id==="Q144"&&["0:2,1",":,-2","...,1"].includes(t))return true;
   if(q.id==="Q68"&&((t==="i"&&key==="-2")||(t==="i+1"&&key==="-1")||(t==="1+i"&&key==="-1")))return true;
   if(q.id==="Q98"&&/^3\.140+$/.test(t))return true;
   return false;
 }
 if(q.accepts)return q.accepts.map((opts,i)=>opts.some(x=>matches(x,i)));
 const candidates=q.a.map(row=>row.map(matches));
 return candidates.sort((a,b)=>b.filter(Boolean).length-a.filter(Boolean).length)[0];
}
function gradeObjective(q,v){
 if(q.type==="fill")return blankHits(q,v).filter(Boolean).length/q.a[0].length;
 if(!answered(q,v))return 0;
 if(q.type==="choice")return Number(v)===q.a?1:0;
 return q.a.some(a=>normOutput(a)===normOutput(v))?1:0;
}
function completedCode(q){
 const sol=q.a[0];
 return q.code.replace(/①|②|③|④|\[____\d\]/g,m=>{
   if(m[0]!=="[")return sol["①②③④".indexOf(m)];
   const value=sol[Number(m[5])-1];
   return ["Q24","Q68","Q144"].includes(q.id)?"["+value+"]":value;
 });
}

"use strict";
// The worker runs in a sandboxed, opaque-origin document. It receives a single answer.
function pythonJob(q,source,progress,job){
 if(source.length>16000)return Promise.resolve({unavailable:"代码超过 16000 字符，暂未运行。"});
 return new Promise(resolve=>{
   const frame=document.createElement("iframe");
   frame.setAttribute("sandbox","allow-scripts");
   frame.setAttribute("aria-hidden","true");
   frame.hidden=true;
   const base="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
   const harness="import ast, sys, io, json, contextlib, re, traceback, os, math\nos.environ['MPLBACKEND']='Agg'\nclass Limited(io.StringIO):\n    def write(self,x):\n        if self.tell()+len(x)>4000: raise ValueError('输出超过 4000 个字符')\n        return super().write(x)\n\ndef norm(s):\n    return re.sub(r'\\s*([,()\\[\\]])\\s*',r'\\1','\\n'.join(' '.join(x.split()) for x in str(s).strip().splitlines()))\ndef short_error(e):\n    stack=[x for x in traceback.extract_tb(e.__traceback__) if x.filename=='answer.py']\n    line=getattr(e,'lineno',0) or (stack[-1].lineno if stack else 0)\n    hints={'SyntaxError':'检查冒号、括号和引号','IndentationError':'检查缩进层次','NameError':'检查变量是否先定义再使用','IndexError':'检查下标和循环终点','TypeError':'核对实参、返回值与运算对象类型','ValueError':'检查输入格式和类型转换','EOFError':'读取的输入行数超过题目提供的行数','ZeroDivisionError':'注意除数不能为零','KeyError':'检查字典键或数据标签'}\n    name=type(e).__name__\n    return (('第 %s 行 · '%line) if line else '')+name+' '+hints.get(name,'')+' '+str(e)[:120]\ndef judge(q,source):\n    checks=[]\n    def save(title,ok,inp='',expected='',actual=''):\n        checks.append(dict(title=title,ok=bool(ok),input=str(inp)[:400],expected=str(expected)[:450],actual=str(actual)[:450]))\n    try:\n        tree=ast.parse(source,'answer.py')\n        for node in ast.walk(tree):\n            if isinstance(node,(ast.Import,ast.ImportFrom)):\n                names=[node.module or ''] if isinstance(node,ast.ImportFrom) else [n.name for n in node.names]\n                if any(n.split('.')[0] not in ('numpy','math','pandas','matplotlib','statistics','collections','functools','itertools','operator','sys','copy','decimal','string','re') for n in names):\n                    return {'unavailable':'该导入超出本课程在线检测范围，请对照评分点核对。'}\n        code=compile(tree,'answer.py','exec')\n    except Exception as e:\n        return {'error':short_error(e),'checks':[]}\n    name={'PYA34':'shift','PYB34':'report','PYC34':'longest','Q120':'ssum','Q121':'stat','Q122':'prime','Q123':'total'}.get(q)\n    def run(data=''):\n        stream=io.StringIO(data+'\\n' if data else '')\n        out=Limited()\n        env={'__name__':'__main__'}\n        calls=[]\n        def trace(frame,event,arg):\n            if event=='call' and frame.f_code.co_filename=='answer.py' and frame.f_code.co_name==name:\n                calls.append(True)\n        old=sys.stdin\n        err=''\n        try:\n            sys.stdin=stream\n            with contextlib.redirect_stdout(out),contextlib.redirect_stderr(Limited()):\n                if name: sys.setprofile(trace)\n                exec(code,env)\n        except BaseException as ex:\n            if not (isinstance(ex,SystemExit) and ex.code in (None,0)):err=short_error(ex)\n        finally:\n            sys.setprofile(None)\n            sys.stdin=old\n        return out.getvalue().strip(),env,bool(calls),err\n    def test(label,data,expect):\n        got,env,called,err=run(data)\n        ok=not err and norm(got)==norm(expect)\n        save(label,ok,data,expect,err or got or '（没有输出）')\n        return env,called\n    if q in ('PYA34','PYB34','PYC34'):\n        cases={\n          'PYA34':[\n             ('题目样例',[1,2,3,4,5,6,7,8,9,0],13),\n             ('单步右移',[-2,8,0,4,1,-3,6,7,9,5],1),\n             ('零位与整圈',list(range(10)),0),\n             ('整圈',list(range(10)),10),\n             ('跨多圈',[2,2,3,-1,-6,1,5,0,7,4],26)],\n          'PYB34':[\n             ('题目样例',[78,60,59,98,54,60,85],60),\n             ('边界等号',[75,74,75,90,71],75),\n             ('全部及格',[60,80,100],60),\n             ('全部低分',[9,8,9,2],10),\n             ('单个成绩',[0],0)],\n          'PYC34':[\n             ('题目样例',[2,7,8,5,1,9,6,7,3,4],5),\n             ('末尾最长',[-1,0,2,5,1,0,3,3,4,5],3),\n             ('没有匹配',[1]*10,2),\n             ('全部达到阈值',[3]*10,3),\n             ('中间中断',[3,4,-1,3,3,4,4,0,3,4],3)]\n        }[q]\n        def ref(a,k):\n            if q=='PYA34':\n                k%=len(a)\n                return a[-k:]+a[:-k]\n            if q=='PYB34':\n                return (sum(x>=k for x in a),[x for x in a if x<k],max(a))\n            best=(-1,0)\n            for i in range(len(a)):\n                j=i\n                while j<len(a) and a[j]>=k:j+=1\n                if j-i>best[1]:best=(i,j-i)\n            return best\n        allcalls=True\n        for i,(label,a,k) in enumerate(cases):\n            expected=ref(a,k)\n            sep='\\n' if q=='PYB34' else ' '\n            data=' '.join(map(str,a))+'\\n'+str(k)\n            env,called=test(label,data,sep.join(map(str,expected)))\n            allcalls=allcalls and called\n            if i==0: first=env\n        fn=first.get(name)\n        contract=callable(fn) and allcalls\n        save('函数定义与主程序调用',contract,'',name+' 定义并调用','已调用' if contract else '没有检测到所要求的函数调用')\n        success=callable(fn)\n        failure=None\n        more={'PYA34':([4,9,3,0],5),'PYB34':([75,60,20,55],60),'PYC34':([3,4,0,4,5,0,0,0,0,0],3)}\n        for a,k in [(a,k) for _,a,k in cases]+[more[q]]:\n            if not success:break\n            data=a[:]\n            expected=ref(a,k)\n            try:\n                with contextlib.redirect_stdout(Limited()):\n                    val=fn(data,k)\n                    if q=='PYB34' and k==60 and fn(a[:])!=expected:\n                        raise ValueError('省略及格线时应默认使用 60')\n                success=(data==expected and val is None) if q=='PYA34' else (val==expected and isinstance(val,tuple))\n                if not success:failure=(str((a,k)),str(expected),('修改后 '+str(data)+'，返回 '+str(val)) if q=='PYA34' else str(val))\n            except BaseException as ex:\n                success=False\n                failure=(str((a,k)),str(expected),short_error(ex))\n        save('原地修改并返回 None' if q=='PYA34' else '函数返回值与边界',success,*(failure or ('','满足接口约定','通过' if success else '未找到函数')))\n        ok=[x['ok'] for x in checks]\n        marks=[any(ok[:5]),ok[0],ok[1] and ok[4],ok[2] and ok[3],ok[5],ok[6]]\n        return {'marks':marks,'checks':checks}\n    cases={\n      'Q53':[('3 8 -2 5','14 8 -2'),('-9 -1 -1','-11 -1 -9'),('4','4 4 4'),('0 0 3','3 3 0')],\n      'Q54':[('level','True'),('Python','False'),('abba','True'),('a','True'),('aA','False')],\n      'Q55':[('3 1 3 2 1','[1, 2, 3]'),('0 -1 2 -1','[-1, 0, 2]'),('4 4','[4]'),('10 2 1','[1, 2, 10]')],\n      'Q83':[(str(n),'优秀' if n>=90 else '良好' if n>=80 else '及格' if n>=60 else '不及格') for n in (85,90,89,80,79,60,59,0,100)],\n      'Q84':[(str(n),str(sum(range(3,n+1,3)))) for n in (10,1,3,12,31)],\n      'Q85':[('7','[0,1,1,2,3,5,8]'),('2','[0,1]'),('3','[0,1,1]'),('9','[0,1,1,2,3,5,8,13,21]')],\n      'Q86':[(str(n),str(flag)) for n,flag in [(17,True),(2,True),(4,False),(25,False),(49,False),(31,True)]],\n      'Q120':[('5','15'),('1','1'),('10','55'),('22','253')],\n      'Q121':[('','(5.0, 8, 2)')],\n      'Q122':[('13','True'),('1','False'),('-3','False'),('2','True'),('9','False'),('49','False')],\n      'Q123':[('','270')]\n    }\n    if q in cases:\n        for i,(d,expected) in enumerate(cases[q]):\n            env,called=test('样例' if not i else '测试 '+str(i+1),d,expected)\n        if name:\n            try:\n                fn=env[name]\n                with contextlib.redirect_stdout(Limited()):\n                    if q=='Q120':ok=fn(7)==28 and fn(2)==3\n                    if q=='Q121':ok=fn([-4,2,8])==(2.0,8,-4) and fn([1])==(1.0,1,1)\n                    if q=='Q122':ok=fn(0) is False and fn(2) is True and fn(9) is False and fn(17) is True\n                    if q=='Q123':ok=fn(x=5,y=-1)==4 and fn()==0\n                save('函数接口与额外实参',called and ok,'','定义、调用并返回正确结果','通过' if called and ok else '检查函数调用与返回值')\n            except BaseException as ex:save('函数接口',False,'',name,short_error(ex))\n    elif q in ('Q168','Q169','Q170','Q171','Q172'):\n        import numpy as np\n        if q in ('Q169','Q170'):import pandas as pd\n        if q=='Q168':\n            env,_=test('统计输出','','55 10 1')\n            save('使用 NumPy 创建整数数组',any(isinstance(v,np.ndarray) and np.array_equal(v,np.arange(1,11)) and v.dtype.kind in 'iu' for v in env.values()) or ('numpy' in source and ('arange(' in source or 'array(' in source) and checks[0]['ok']))\n        elif q=='Q169':\n            env,_=test('成绩均值','','85.0')\n            save('姓名及成绩列',any(isinstance(v,pd.DataFrame) and {'name','score'}<=set(v.columns) and list(v['name'])==list('ABC') and list(v['score'])==[85,92,78] for v in env.values()))\n        elif q=='Q170':\n            for n in (7,3):\n                df=pd.DataFrame({'name':list('ABCDEFG'[:n]),'score':[80,75,90,98,63,97,85][:n]})\n                df.to_csv('scores.csv',index=False)\n                test(str(n)+' 行数据','',str(df.head(5))+'\\n'+str(df.score.mean()))\n        else:\n            import matplotlib\n            matplotlib.use('Agg')\n            import matplotlib.pyplot as plt\n            plt.close('all')\n            shown=[]\n            plt.show=lambda *a,**kw:shown.append(True)\n            got,env,_,error=run()\n            if error:return {'error':error,'checks':[]}\n            axes=plt.gcf().axes\n            save('调用 show 显示图形',bool(shown))\n            def curve(ax,x,y):\n                return any(len(l.get_xdata())==len(x) and np.allclose(l.get_xdata(),x) and np.allclose(l.get_ydata(),y) for l in ax.lines)\n            if q=='Q171':\n                x=np.linspace(0,2*np.pi,100)\n                axes.sort(key=lambda ax:ax.get_position().x0)\n                save('一行两列布局',len(axes)==2 and axes[0].get_position().x1<=axes[1].get_position().x0)\n                for i,func in enumerate([np.sin,np.cos]):\n                    save(('左图正弦','右图余弦')[i]+'与标题',len(axes)>i and bool(axes[i].get_title()) and curve(axes[i],x,func(x)))\n            else:\n                ax=axes[0] if axes else plt.gca()\n                save('数据与红色虚线',curve(ax,[1,2,3,4],[2,4,6,8]) and any(matplotlib.colors.to_hex(l.get_color())=='#ff0000' and l.get_linestyle()=='--' for l in ax.lines))\n                save('坐标轴与标题',ax.get_xlabel()=='x' and ax.get_ylabel()=='y' and ax.get_title()=='Linear')\n                save('网格与图例',any(g.get_visible() for g in ax.get_xgridlines()) and ax.get_legend() is not None and len(ax.get_legend().get_texts())>0)\n            plt.close('all')\n    else:return {'unavailable':'该题暂不支持运行，请按评分点复核。'}\n    return {'checks':checks}\ndef grade_payload(payload):\n    try:\n        item=json.loads(payload)\n        return json.dumps(judge(item['id'],item['source']),ensure_ascii=False)\n    except BaseException as e:return json.dumps({'unavailable':'本次未能完成检测。'+short_error(e)},ensure_ascii=False)\n";
   let done=false,clock;
   function finish(report){
     if(done)return;
     done=true;
     clearTimeout(clock);
     window.removeEventListener("message",listen);
     frame.remove();
     resolve(report);
   }
   job.abort=()=>finish({unavailable:"已停止"});
   function listen(event){
     if(event.source!==frame.contentWindow||!event.data)return;
     const data=event.data;
     if(data.type==="boot"){
       const packages=[];
       if(["Q168","Q169","Q170","Q171","Q172"].includes(q.id)||/\bnumpy\b/.test(source))packages.push("numpy");
       if(["Q169","Q170"].includes(q.id)||/\bpandas\b/.test(source))packages.push("pandas");
       if(["Q171","Q172"].includes(q.id)||/\bmatplotlib\b/.test(source))packages.push("matplotlib");
       frame.contentWindow.postMessage({base,harness,packages,payload:JSON.stringify({id:q.id,source})},"*");
     }else if(data.type==="running"){
       clearTimeout(clock);
       progress("正在运行测试用例…");
       clock=setTimeout(()=>finish({unavailable:"运行超过 8 秒，检测已停止。请检查循环是否有退出条件。"}),8000);
     }else if(data.type==="done"){
       try{
         const result=JSON.parse(data.result);
         if(!result.unavailable&&(!Array.isArray(result.checks)||result.checks.length>15))throw Error();
         finish(result);
       }catch{finish({unavailable:"未能识别检测结果，请重试。"});}
     }else if(data.type==="fail")finish({unavailable:"Python 环境暂时无法加载。请联网重试，或对照下方评分点核对。"});
   }
   function launchWorker(){
     self.onmessage=async({data:d})=>{
       try{
         importScripts(d.base+"pyodide.js");
         const py=await loadPyodide({indexURL:d.base,env:{MPLBACKEND:"Agg"}});
         if(d.packages.length)await py.loadPackage(d.packages);
         py.runPython(d.harness);
         py.globals.set("_submission_text",d.payload);
         self.postMessage({type:"running"});
         const result=py.runPython("grade_payload(_submission_text)");
         self.postMessage({type:"done",result});
       }catch{self.postMessage({type:"fail"});}
     };
   }
   function relay(workerSource){
     window.onmessage=e=>{
       if(e.source!==parent)return;
       window.onmessage=null;
       try{
         const file=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
         const worker=new Worker(file);
         worker.onmessage=ev=>parent.postMessage(ev.data,"*");
         worker.onerror=()=>parent.postMessage({type:"fail"},"*");
         worker.postMessage(e.data);
       }catch{parent.postMessage({type:"fail"},"*");}
     };
     parent.postMessage({type:"boot"},"*");
   }
   const policy="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: "+base+"; connect-src "+base+"; worker-src blob:";
   frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="'+policy+'"><script>('+relay.toString()+')('+JSON.stringify('('+launchWorker.toString()+')()')+')<\/script>';
   window.addEventListener("message",listen);
   clock=setTimeout(()=>finish({unavailable:"加载超时。首次检测需要联网下载 Python 运行环境，可稍后重试。"}),60000);
   document.body.appendChild(frame);
 });
}

