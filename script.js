
"use strict";
// Seeded synthetic sample data — same 60 houses on every load. NOT real listings.
var seed=42;function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
var LOCS=["Suburb","City","Prime"],LOC_SCORE={Suburb:0,City:1,Prime:2};
var DATA=[];
for(var i=0;i<60;i++){
  var loc=LOCS[i%3],area=Math.round(650+rnd()*2350),bed=2+Math.floor(rnd()*4),
      bath=1+Math.floor(rnd()*3),age=Math.floor(rnd()*30);
  var price=18+area*0.028+bed*4.5+bath*3.2-age*0.35+LOC_SCORE[loc]*22+(rnd()-0.5)*14;
  DATA.push({loc:loc,area:area,bed:bed,bath:bath,age:age,price:Math.max(12,Math.round(price*10)/10)});
}
function $(id){return document.getElementById(id);}
function features(h){return[1,h.area/1000,h.bed,h.bath,h.age,LOC_SCORE[h.loc]];}
// Least squares via normal equations + Gaussian elimination with partial pivoting.
function fit(rows){
  var n=6,A=[],b=[],r,c,k;
  for(r=0;r<n;r++){A.push(new Array(n).fill(0));b.push(0);}
  rows.forEach(function(h){var x=features(h);for(r=0;r<n;r++){b[r]+=x[r]*h.price;for(c=0;c<n;c++)A[r][c]+=x[r]*x[c];}});
  for(c=0;c<n;c++){
    var piv=c;for(r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[piv][c]))piv=r;
    var tA=A[c];A[c]=A[piv];A[piv]=tA;var tb=b[c];b[c]=b[piv];b[piv]=tb;
    for(r=c+1;r<n;r++){var f=A[r][c]/A[c][c];for(k=c;k<n;k++)A[r][k]-=f*A[c][k];b[r]-=f*b[c];}
  }
  var w=new Array(n).fill(0);
  for(r=n-1;r>=0;r--){var s=b[r];for(c=r+1;c<n;c++)s-=A[r][c]*w[c];w[r]=s/A[r][r];}
  return w;
}
var W=fit(DATA);
function predict(h){var x=features(h);return x.reduce(function(s,v,j){return s+v*W[j];},0);}
function rSquared(){
  var mean=DATA.reduce(function(s,h){return s+h.price;},0)/DATA.length,ssT=0,ssR=0;
  DATA.forEach(function(h){ssT+=Math.pow(h.price-mean,2);ssR+=Math.pow(h.price-predict(h),2);});
  return 1-ssR/ssT;
}
function fmt(n){return "₹"+n.toFixed(1)+" lakh";}
$("modelOut").innerHTML="<p>Multiple linear regression (least squares) on all 60 sample houses.<br>"+
 "<strong>R² = "+rSquared().toFixed(3)+"</strong> — the model explains about "+Math.round(rSquared()*100)+"% of price variation in this sample.</p>"+
 "<table><tr><th style='text-align:left'>Term</th><th>Effect (₹ lakh)</th></tr>"+
 [["Base (intercept)",W[0]],["Per 1,000 sq ft",W[1]],["Per bedroom",W[2]],["Per bathroom",W[3]],["Per year of age",W[4]],["Per location tier up",W[5]]]
 .map(function(r){return "<tr><td style='text-align:left'>"+r[0]+"</td><td>"+(r[1]>=0?"+":"")+r[1].toFixed(2)+"</td></tr>";}).join("")+"</table>";
function filtered(){
  var loc=$("locFilter").value,minB=+$("minBeds").value,
      minP=$("minPrice").value===""?0:+$("minPrice").value,
      maxP=$("maxPrice").value===""?Infinity:+$("maxPrice").value;
  if(isNaN(minP)||isNaN(maxP)||minP<0||maxP<0){$("filterError").textContent="Prices must be zero or positive numbers.";return null;}
  if(minP>maxP){$("filterError").textContent="Min price is above max price — no house can match.";return null;}
  $("filterError").textContent="";
  return DATA.filter(function(h){return(!loc||h.loc===loc)&&h.bed>=minB&&h.price>=minP&&h.price<=maxP;});
}
function drawScatter(rows){
  var cv=$("chart1"),ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
  var pad=46,maxA=3200,maxP=180;
  ctx.strokeStyle="#999";ctx.beginPath();ctx.moveTo(pad,10);ctx.lineTo(pad,cv.height-pad);ctx.lineTo(cv.width-10,cv.height-pad);ctx.stroke();
  ctx.fillStyle="#555";ctx.font="12px Verdana";ctx.fillText("sq ft",cv.width-70,cv.height-14);ctx.fillText("₹ lakh",8,20);
  var colors={Suburb:"#4a7c59",City:"#d9a441",Prime:"#7a2e1d"};
  rows.forEach(function(h){
    ctx.fillStyle=colors[h.loc];ctx.beginPath();
    ctx.arc(pad+h.area/maxA*(cv.width-pad-16),cv.height-pad-h.price/maxP*(cv.height-pad-16),4,0,7);ctx.fill();
  });
  ctx.fillStyle="#333";ctx.fillText("Suburb",pad+6,24);ctx.fillText("City",pad+70,24);ctx.fillText("Prime",pad+118,24);
}
function drawBars(){
  var cv=$("chart2"),ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
  var avgs=LOCS.map(function(l){var r=DATA.filter(function(h){return h.loc===l;});return r.reduce(function(s,h){return s+h.price;},0)/r.length;});
  var max=Math.max.apply(null,avgs),colors=["#4a7c59","#d9a441","#7a2e1d"];
  avgs.forEach(function(v,i){
    var bw=110,x=90+i*180,h=v/max*200;
    ctx.fillStyle=colors[i];ctx.fillRect(x,cv.height-50-h,bw,h);
    ctx.fillStyle="#333";ctx.font="14px Verdana";ctx.fillText(LOCS[i],x+18,cv.height-28);
    ctx.fillText("₹"+v.toFixed(0)+"L",x+24,cv.height-58-h);
  });
}
function render(){
  var rows=filtered();if(rows===null){$("tableBody").innerHTML="";$("stats").textContent="";$("emptyState").hidden=true;return;}
  rows=rows.slice().sort(function(a,b){return b.price-a.price;});
  $("emptyState").hidden=rows.length>0;
  $("tableBody").innerHTML=rows.map(function(h){return "<tr><td>"+h.loc+"</td><td>"+h.area+"</td><td>"+h.bed+"</td><td>"+h.bath+"</td><td>"+h.age+"</td><td>"+h.price.toFixed(1)+"</td></tr>";}).join("");
  if(rows.length){
    var avg=rows.reduce(function(s,h){return s+h.price;},0)/rows.length;
    $("stats").innerHTML="Showing <strong>"+rows.length+"</strong> of 60 sample houses · average "+fmt(avg)+" · range "+fmt(rows[rows.length-1].price)+" – "+fmt(rows[0].price);
  }else $("stats").textContent="Showing 0 of 60 sample houses.";
  drawScatter(rows);
}
["locFilter","minBeds","minPrice","maxPrice"].forEach(function(id){$(id).addEventListener("input",render);$(id).addEventListener("change",render);});
$("predictBtn").onclick=function(){
  var area=+$("pArea").value,bed=+$("pBed").value,bath=+$("pBath").value,age=+$("pAge").value;
  if(!(area>=200&&area<=20000)){$("predError").textContent="Area must be between 200 and 20,000 sq ft.";$("predOut").innerHTML="";return;}
  if(!(bed>=1&&bed<=10&&bath>=1&&bath<=8&&age>=0&&age<=100)){$("predError").textContent="Bedrooms 1–10, bathrooms 1–8, age 0–100.";$("predOut").innerHTML="";return;}
  $("predError").textContent="";
  var p=predict({area:area,bed:bed,bath:bath,age:age,loc:$("pLoc").value});
  $("predOut").innerHTML='Model estimate: <span class="big">'+fmt(Math.max(p,1))+"</span><br><small>From the sample-data regression above — an illustration of the method, not a valuation.</small>";
};
render();drawBars();
