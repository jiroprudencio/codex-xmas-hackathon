// Pixel coordinates are snapped before drawing. The CSS scales the finished frame.
const canvas = document.querySelector('#office')
const c = canvas.getContext('2d', { alpha: false })
const ink = '#191533', edge = '#32234e', mauve = '#79517e', gold = '#ffce72'
const white = '#fff2d7', mint = '#65f5d0', pink = '#ff7477', blue = '#859dff'
function box(x,y,w,h,colour) {
  c.fillStyle = colour
  c.fillRect(Math.floor(x),Math.floor(y),w,h)
}
function slab(x,y,w,h,colour,border = ink) {
  box(x,y,w,h,border)
  box(x+1,y+1,w-2,h-2,colour)
}
function oval(x,y,w,h,colour) {
  for(let j=0; j<h; j++) {
    const margin = Math.round(w/2 * (1 - Math.sqrt(1 - ((2*j+1)/h-1)**2)))
    box(x+margin,y+j,w-2*margin,1,colour)
  }
}
function glow(x,y,size,colour) {
  const light = c.createRadialGradient(x,y,0,x,y,size)
  light.addColorStop(0,colour)
  light.addColorStop(1,colour.slice(0,7)+'00')
  box(x-size,y-size,size*2,size*2,light)
}
function star(x,y,colour) {
  box(x-2,y,5,1,colour)
  box(x,y-2,1,5,colour)
}
function city(t,bay=0) {
  box(59,0,222,99,ink)
  const sky = c.createLinearGradient(0,0,0,85)
  ;['#484797','#8864c4','#e588bc','#ffa178','#ffdb88'].forEach((col,i)=>sky.addColorStop(i/4,col))
  box(63,0,214,94,sky)
  for(let i=0;i<58;i++) box(65+(i*71%210),i*i*7%53,i%4===0?2:1,1,'#ffe8db99')
  for(let i=0;i<26;i++) {
    const x=66+i*37%184, y=30+i*43%36
    box(x,y,6+i%19,1+i%2,'#ffb8beaa')
    box(x+6,y-1,4+i%9,1,'#ffbeb49a')
  }
  if(!bay) {
    glow(203,54,37,'#ffbd62b0')
    oval(192,43,23,23,'#fff6b3')
    box(189,57,31,1,'#ffbc88')
    box(191,61,25,1,'#ffac89')
  }
  for(let layer=0;layer<3;layer++) {
    for(let i=0;i<19;i++) {
      let x=63+i*12+layer*3
      if(x>265) break
      const y=47+layer*11+(i*13+layer*4+Math.abs(bay))%21+(!bay&&i>9&&i<13?11:0)
      const col=['#b06798','#724482','#41336c'][layer]
      box(x,y,12,94-y,col)
      box(x+2,y-3,6,4,col)
      if(i%4===1) {
        box(x+5,y-14,1,13,col)
        box(x+5,y-14,1,1,Math.floor(t*2)%2?pink:white)
      }
      for(let j=0;j<3;j++) for(let k=y+3;k<91;k+=5)
        if((i*7+j*3+k)%7<4) box(x+2+j*3,k,2,2,(k+i)%3?gold:'#f39598')
    }
  }
  // Snow stays behind the window frames and the desk.
  for(let i=0;i<36;i++) {
    const x=68+(i*71)%202+3*Math.sin(i+t*.7)
    const y=(i*29+Math.abs(bay)+t*(5+i%3))%91
    box(x,y,i%4?1:2,i%4?1:2,'#fff8edce')
  }
  for(const x of [63,132,205,274]) {
    box(x,0,4,95,edge)
    box(x+4,0,1,95,'#ffb995')
    for(let i=0;i<17;i++) box(x+9+i,18+i*2,3,3,'#fff3ef12')
  }
  for(let i=0;i<3;i++) {
    box(60,i*5,220,4,'#3c2b61')
    box(60,i*5+3,220,1,'#995885')
  }
  slab(55,92,231,6,'#935574')
  box(56,92,229,2,'#f38b80')
}
function plant(x,y,s) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  for(let i=-2;i<=2;i++) {
    for(let j=0;j<13;j++) {
      const dx=Math.floor(i*j*.35), dy=-6-j+Math.floor(i*i*j*.15)
      const w=j<3||j>10?2:4
      box(dx-1,dy,w+1,2,'#1e4354')
      box(dx,dy,w-1,1,i%2?'#3b9889':'#67cf9e')
    }
  }
  slab(-5,-7,11,8,'#b95356')
  slab(-6,-8,13,3,'#ff9561')
  box(-4,-5,2,4,'#eb7457')
  c.restore()
}
function christmasTree(x,base) {
  slab(x-5,base-7,11,8,'#b95356')
  box(x-4,base-5,3,4,'#ed8465')
  for(let tier=2;tier>=0;tier--) {
    const y=base-33+tier*7
    for(let row=0;row<13;row++) {
      const width=Math.floor(row*(8+tier*3)/12)
      box(x-width-1,y+row,2*width+3,2,ink)
      box(x-width,y+row,width+1,1,'#51b887')
      box(x+1,y+row,width,1,'#206458')
    }
    box(x-tier*3-4,y+9,3,3,[pink,gold,blue][tier])
    box(x+tier*2+1,y+6,3,3,[gold,blue,pink][tier])
  }
  glow(x,base-34,11,'#ffce7299')
  box(x-1,base-37,3,7,gold)
  box(x-3,base-35,7,3,gold)
  star(x,base-34,white)
}
// Keep extending the same wall, cable and floor through both sides of the office.
function wings(t,left,right) {
  // Additional window bays look out on the same skyline, with just one sun.
  for(let bay=0; ;bay++) {
    const west=-264-bay*263, east=466+bay*263
    if (west+231<=left && east>=right) break
    for(const x of [west,east]) {
      if(x+231<=left || x>=right) continue
      c.save()
      c.translate(x-55,0)
      city(t,x)
      box(55,0,231,98,'#1b144843')
      c.restore()
      if(bay) plant(x+(x<0?247:-16),135,1.8)
    }
  }
  // A taller tree with lights and parcels in front of the west window.
  c.save()
  c.translate(-33,116)
  c.scale(2,2)
  christmasTree(0,0)
  c.restore()
  for(let row=0;row<3;row++) {
    const width=9+row*6
    for(let x=-width;x<=width;x++) {
      const y=62+row*15+Math.round(4*(1-(x/width)**2))
      box(x-33,y,1,1,'#e5a058')
      if(x%7===0) box(x-34,y,2,2,[white,gold,mint][row])
    }
  }
  for (const [x,y,w,wrap,ribbon] of [[-58,107,21,'#91455d',gold],[-24,110,16,'#59649d',mint],[-41,114,22,'#277777',pink]]) {
    slab(x,y,w,127-y,wrap)
    slab(x-1,y,w+2,5,wrap)
    box(x+w/2-2,y+1,3,125-y,ribbon)
    box(x+w/2-5,y-3,4,3,ribbon)
    box(x+w/2,y-3,4,3,ribbon)
  }
  // A glazed office door with a holly wreath and a red bow.
  slab(411,23,48,102,'#91506a')
  slab(414,26,42,99,'#723d57')
  slab(418,31,34,48,edge)
  box(420,33,30,44,'#67548b')
  for (const x of [418,436]) slab(x,92,16,27,'#814963',edge)
  slab(447,81,6,8,edge)
  oval(448,82,4,4,gold)
  oval(420,42,30,30,ink)
  oval(422,43,26,27,'#186156')
  oval(427,49,16,16,ink)
  oval(428,50,14,14,'#67548b')
  for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6
    const x=435+Math.round(11*Math.cos(angle)), y=56+Math.round(11*Math.sin(angle))
    oval(x-3,y-3,6,6,'#32876c')
    box(x-2,y-2,3,1,'#72b891')
    if(i%2) box(x,y,3,3,pink)
  }
  sprite(426,39,['cc.....cc','cpccpccpc','cdccpccdc','cc.c.c.cc','..cc.cc..'])
}

function room(left,top) {
  const {width,height}=canvas
  const right=left+width, bottom=top+height
  box(left,top,width,height,'#583762')
  for(let x=1+8*Math.floor(left/8);x<right;x+=8) box(x,top,1,125-top,'#4b335c')
  if(top<0) {
    for(const x of [54,281,372]) {
      slab(x,top-1,9,2-top,edge)
      box(x+2,top,1,-top,mauve)
    }
    box(0,-27,width,6,edge)
    box(0,-27,width,1,mauve)
    const shade=c.createLinearGradient(0,top,0,0)
    shade.addColorStop(0,ink)
    shade.addColorStop(1,'#19153300')
    box(0,top,width,-top,shade)
  }
  box(left,0,width,6,edge)
  box(left,116,width,10,edge)
  box(left,125,width,bottom-125,'#422c52')
  for(let y=126,i=0;y<bottom;y+=6,i++) {
    box(left,y,width,1,edge)
    const joint=i*31%73
    for(let x=joint+73*Math.floor((left-joint)/73);x<right;x+=73) box(x,y,1,6,edge)
  }
  if(bottom>152) {
    const shade=c.createLinearGradient(0,140,0,bottom)
    shade.addColorStop(0,'#19153300')
    shade.addColorStop(1,ink)
    box(0,140,width,bottom-140,shade)
  }
}

function office(t,left,top) {
  const right=canvas.width+left
  room(left,top)
  if(canvas.width>400) wings(t,left,right)
  city(t)
  // Framed mountain print and a tiny wall clock
  slab(9,31,37,44,'#ed946d',ink)
  slab(12,34,31,38,'#655299')
  oval(26,39,10,10,gold)
  for(let i=0;i<17;i++) {
    box(27-i*.8,54+i,1+Math.floor(i*1.6),1,'#ef86a0')
    box(13,51+i,Math.min(29,6+i),1,edge)
    box(41-i,53+i,i+1,1,'#342756')
  }
  oval(289,18,21,21,ink)
  oval(291,20,17,17,'#c37e84')
  oval(292,21,15,15,'#ffe3ad')
  for(let i=0;i<12;i++) box(299+Math.round(6*Math.sin(i*Math.PI/6)),28+Math.round(6*Math.cos(i*Math.PI/6)),1,1,edge)
  box(299,23,1,6,ink)
  for(let i=0;i<5;i++) box(299-i,28-i,1,1,ink)
  box(299,28,1,1,pink)
  slab(344,16,60,115,'#854659')
  box(348,19,52,108,edge)
  for(let i=0;i<4;i++) {
    const y=42+i*27
    for(let j=0;j<8;j++) {
      const x=349+j*7,h=12+(i*17+j*5)%11
      if(i===1&&j<4) continue
      slab(x,y-h,7,h,[mauve,'#ba576b','#6774a3','#bf7859','#479093'][(i*7+j)%5])
      box(x+1,y-h+3,4,1,'#ffdf9c')
      box(x+1,y-4,4,1,'#352954')
    }
    box(345,y,55,4,'#884757')
    box(345,y,55,1,'#cd7770')
  }
  plant(361,68,1.3)
  for(let i=0;i<3;i++) {
    const x=352+i*15
    slab(x,106,14,16,'#715070')
    box(x+3,109,8,4,'#bb8690')
  }
  // Festoon cable and coloured bulbs
  const cord = x=>Math.round(5+12*Math.abs(Math.sin((x+18)*Math.PI/137)))
  for(let x=left;x<right;x++) box(x,cord(x),1,2,ink)
  for(let i=Math.floor((left+5)/20);i*20+5<right+10;i++) {
    const x=i*20+5,y=cord(x)+2
    const colour=[pink,gold,mint,'#ff91c4',blue,gold][(i%6+6)%6]
    box(x-1,y,3,3,ink)
    glow(x,y+4,10,colour+'65')
    oval(x-2,y+2,5,6,colour)
    box(x-1,y+3,2,3,white)
  }
  christmasTree(254,91)
  plant(12,139,2)
}

const colours = {
  x:ink, h:'#412443', a:'#804053', b:'#bb5a53', s:'#ffbf88', r:'#ec8068',
  w:white, v:'#8a79a8', g:'#c9bada', m:mint, l:'#3ab3bd', p:pink, y:gold,
  c:'#ef354a', d:'#a01e46', k:'#c88055', n:'#80504b', e:'#166351'
}
function sprite(x,y,rows,scale=2) {
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
    if(colours[key]) box(x+i*scale,y+j*scale,scale,scale,colours[key])
  }))
}
const santaHat = [
  '        xxxxxxxxxx         ',
  '      xxppppppppppxx       ',
  '     xpppcccccccccccxx     ',
  '    xpcccccddddcccccccx    ',
  '   xpccddxddcccccccppccx   ',
  '  xpccddxdccccccccccppccx  ',
  '  xccddxdccccccccccccpccx  ',
  '  xcddxddddccccccccccccdx  ',
  '  xddxxxxxxxxxxxxxxxxxxxxx ',
  '  xxxgwwwwwwwwwwwwwwwwwwwx ',
  ' xxxgxwwwwwwwwwwwwwwwwwwgx ',
  'xwwwxggggggggggggggggggggx ',
  'xwwwgxxxxxxxxxxxxxxxxxxxx  ',
  'xwwggx                     ',
  ' xggx                      ',
  '  xx                       '
]
const seniorHat = santaHat.map(row=>[...row].reverse().join(''))
const dev = [
  '        xx     xxx      ',
  '   xx  xabxxxxxahx  xx  ',
  '   xaxxabbabbbaahxxxax  ',
  '   xhabbbaaaaaaaaabbax  ',
  '  xhaaxxxxxxxxhaabbahxx ',
  ' xhhxxmmmmmmmmxxhhaabbax',
  ' xhxmmlxxxxxxxlmxhhhaax ',
  'xxxmlxxhhahhhhxxxxahhhxx',
  'xhxlxhhhaahhsahhhsxhhax ',
  'xhxxhhhahhsssshsssrxhx  ',
  ' xhhhahhrrsxsssssxsxx   ',
  ' xxxhhhhsxxsssssssxxx   ',
  'xllxxhhxxxxxxxxxxxxxxx  ',
  'xmmmlxrxwwwwwxsxwwwwx   ',
  'xmllmxsxwwwxxxsxwwxxx   ',
  'xmlmmxrxwwwxxxsxwwxxx   ',
  'xllmlxsrxxxxxsrsxxxxrxx ',
  ' xxmxhssrrrssssssrrsssx ',
  '  xxhhxrssssssxxxssssx  ',
  '    xhhxrrsssxpwwxssx   ',
  '    xxxxrrrrrssssrrx    ',
  '       xxxxxxxxxxxx     '
]
const elder = [
  '        xxx    xxx     ',
  '       xwwwxxxxwwx     ',
  '     xxwwwwwwwwwwxxxx  ',
  '    xwwwggwwwwwwwwwwx  ',
  '   xwwgggggggwwwwggx   ',
  '  xwgggrrrrrrggwwggxx  ',
  '  xggssssssssrrggwwwgx ',
  '  xgsswwsssswwssggwggx ',
  '  xssgggssssgggsrgwgvx ',
  '  xssssssssssssssxgvx  ',
  ' xxxxxxxxxxxxxxxxsgvxx ',
  ' xssssssxrxsssssxrxrsx ',
  ' xsxxxxsxsxsxxxxxsxssx ',
  ' xssssssxsxsssssxsrxx  ',
  '  xxxrrrssrxxxxxsrgx   ',
  '  xgssrrrrrsssssggvx   ',
  '  xgwggwwwwgggwwggvx   ',
  '   xgwwxxxxwwwwwgvx    ',
  '    xgwxhhxwwwwgvx     ',
  '     xwwxxwwwggvx      ',
  '      xgwwwwggvx       ',
  '       xxxxxxxx        '
]
function chair(x,y) {
  slab(x-25,y-57,38,40,'#343058')
  slab(x-23,y-58,37,35,'#50406a')
  slab(x-19,y-54,29,28,'#635080',edge)
  slab(x-22,y-24,46,10,'#44365a')
  slab(x-3,y-15,7,12,'#85709b')
  slab(x-19,y-6,39,4,'#705681')
  for(const j of [-16,0,16]) oval(x+j-3,y-4,7,7,ink)
}
// Nora appears behind the monitor while her feature request is on screen.
const supervisor = [
  '           xxxxxx    ',
  '          xhhvvhhx   ',
  '          xhvvhhhx   ',
  '        xxxcccccxx   ',
  '     xxxhhhhhxxxxx   ',
  '    xhhvvhhhhhhhhxx  ',
  '   xhvvhhhhhxxhhhhx  ',
  '  xhhhhhhxxxkkxhhhhx ',
  '  xhhhhxxkkkkkkxhhhx ',
  '  xhhxxkkkkkkkkkxhhx ',
  '  xhxkkxxxkkkxxxkxhx ',
  ' xhxyyyyyykkkyyyyyyx ',
  ' xhxywwxwyyyyywwxwyx ',
  ' xhxywwxwyknkywwxwyx ',
  ' xhkyyyyyykkkyyyyyyx ',
  ' xhyykkkknnnkkkkkyyx ',
  ' xhhxkkkxxxxxkkknxhx ',
  ' xhhxxnkkwwwkkknxxhx ',
  '  xxxxnnkkkkkknnxxx  ',
  '     xxnnnnnnnxx     '
]
function drawSupervisor(t) {
  const bob = Math.round(Math.sin(t*4))
  slab(201,71,35,30,'#166351')
  sprite(199,76,['xxmmmwwwwwmmmmmxx','xmemmwwcwwmmmeemx','xememewcweememeex','xemeemcccmemeemex'])
  sprite(196,35+bob,supervisor)
  // Raised phone and a gold earring on each side.
  slab(224,76+bob,14,21,edge)
  box(226,78+bob,10,14,mint)
  for (let i=0;i<3;i++) box(228,81+bob+i*3,6-i,1,ink)
  slab(233,88+bob,7,8,'#c88055')
}

const palm = [
  '  x x  ',
  ' xsxsxx',
  ' xsxsxsx',
  ' xsxsxsx',
  'xxsssssx',
  'xssssssx',
  ' xssssrx',
  '  xrrrx ',
  '   xxx  '
]
function handsUp(t,x,y,sleeve) {
  const bob=Math.round(Math.sin(t*13)*2)
  for(const side of [-1,1]) {
    const wrist=x+side*30, top=y+16+side*bob
    slab(wrist-4,top+14,10,y+46-top-14,sleeve)
    slab(wrist-(side>0?14:4),y+39,20,9,sleeve)
    box(wrist-3,top+18,8,2,white)
    sprite(wrist-8,top,palm)
  }
}
function coder(t,vol,panic) {
  const loud=panic||vol>=.65, busy=panic||vol>=.32
  const speed=loud?21:busy?14:6
  const beat=Math.floor(t*speed)%2
  const y=(loud?45:busy?48:51)+Math.round(Math.sin(t*speed)*(1+vol))
  oval(48,132,94,12,edge)
  chair(84,140)
  slab(86,113,25,20,edge)
  slab(97,127,22,7,ink)
  box(102,129,15,2,white)
  slab(75,85,33,30,'#237491')
  slab(72,88,34,12,'#44c8bb')
  box(76,89,22,3,mint)
  const face=dev.slice()
  if (!busy) {
    face[18]='    xhhxrrssssssssssx  '
    face[19]='    xhhxrrsssxxxxssx   '
  } else if (loud) {
    face[10]=' xhhhahhrrxxxssssxxsx   '
    face[11]=' xxxhhhhsssssssssssxx   '
    face[13]='xmllmxrxwwwwwxsxwwwwx   '
    face[14]='xmllmxsxwwxwwxsxwwxwx   '
    face[15]='xmllmxrxwwwwwxsxwwwwx   '
    face[17]=' xxmxhsspppsssxxxpppsx  '
    face[18]='  xxhhxrsssssxxxxxssx   '
    face[19]='    xhhxrrsssxpppxsx    '
    face[20]='    xxxxrrrrrxxxxxrx    '
  }
  sprite(70,y,face)
  sprite(64,y-16,santaHat)
  if (panic) {
    handsUp(t,94,y,'#3eb6b3')
    slab(120,y-13,7,12,gold)
    slab(121,y,5,5,gold)
    return
  }
  slab(100,96,23,10,'#207c91')
  slab(117,95+beat*3,14,8,'#ffbc87')
  slab(77,95,14,13,'#3eb6b3')
  slab(80,101,30,8,'#2c959f')
  box(82,102,20,2,mint)
  slab(106,100-beat*3,14,9,'#ffb57b')
  box(108,102-beat*3,10,2,'#ffe0a9')
  if (!busy) return
  for(let i=0;i<(loud?4:1);i++) {
    const offset=(Math.floor(t*(loud?17:9))+i*7)%18
    const x=65-offset,y=69+i*7-offset
    box(x,y,3,4,'#72ddeb')
    box(x+1,y,2,2,white)
  }
  if (!loud) return
  for(let i=0;i<3;i++) {
    const x=118+i*5,y=49-Math.floor(t*6)%2
    box(x,y+3-Math.abs(i-1)*3,2,6,gold)
  }
}
function senior(t,phase,vol,panic) {
  const walk=phase==='walk', awake=panic||['review','slack','crash','noise'].includes(phase)
  const x=walk?Math.round(284-39*Math.sin(t*.95)**2):288
  const peeking=!walk && !awake && vol>=.65
  const resting=peeking?53:vol>=.32?57:60
  const y=walk?43+Math.floor(2*Math.sin(t*8)):awake?51:resting+Math.round(Math.sin(t*2))
  oval(252,134,96,12,edge)
  chair(318,140)
  for(let j=0;j<2;j++) {
    const leg=x+(j?20:1)+(walk?Math.floor((j?9:-9)*Math.sin(t*9)):0)
    slab(leg,108,15,27,'#363861')
    slab(leg-7,129,22,9,'#2a2347')
    box(leg-5,135,18,2,'#9585af')
  }
  slab(x+1,y+33,37,119-y-33,'#6e68a6')
  box(x+4,y+40,17,116-y-40,'#a393cd')
  box(x+10,y+44,4,113-y-44,'#ab445a')
  if (!panic) {
    slab(x+27,y+37,12,18,'#9886c9')
    slab(x+(walk?-18:10),y+48,walk?55:25,10,'#af9bd3')
    slab(x+(walk?-23:4),y+49,12,8,'#fcaa79')
  }
  const hair=elder.slice()
  if (awake) {
    hair[11]=hair[13]=' xsswwwwxrxswwwwxrxrsx '
    hair[12]=' xssxxwwxsxsxxwwxsxssx '
  }
  if (panic) {
    hair[11]=hair[13]=' xwwwwwwxrxwwwwwxrxrsx '
    hair[12]=' xwwxxwwxsxwwxwwxsxssx '
    hair[17]='   xgwxxxxxxwwwgvx    '
    hair[18]='    xgwxppxwwwgvx     '
  }
  if (peeking) {
    hair[11]=hair[13]=' xwwwwwwxrxsssssxrxrsx '
    hair[12]=' xwxxwwwxsxsxxxxxsxssx '
    hair[17]='   xgwwwwwwwwwwwgvx    '
    hair[18]='    xgwxxxxxwwwgvx     '
  }
  sprite(x,y,hair)
  sprite(x,y-16,seniorHat)
  if (panic) handsUp(t,x+22,y,'#af9bd3')
  if (awake) {
    slab(x+43,y-24,9,15,pink)
    slab(x+44,y-8,7,6,pink)
  } else if (peeking) {
    sprite(x+41,y-26,['xyyyyx','yyxxyy','xxxxyy','xxxyyx','xxyyxx','xxxxxx','xxyyxx'],2)
  } else {
    for(let i=0;i<(vol>=.32?1:3);i++) {
      const z=8+i*2
      const a=x+42+13*i,b=y-23-i*7+Math.floor(Math.sin(t*2+i)*2)
      for(const [offset,col] of [[1,edge],[0,white]]) {
        box(a,b+offset,z,2,col)
        box(a,b+z-2+offset,z,2,col)
        for(let j=1;j<z-1;j++) box(a+z-j-2,b+j+offset,3,1,col)
      }
    }
  }
}
const bug = [
  '  x     x  ',
  '   xxxxx   ',
  'x xxwxwxx x',
  ' xxxcccxxx ',
  '  xccxccx  ',
  'xxxccxccxxx',
  '  xccxccx  ',
  ' xxccxccxx ',
  'x  xxxxx  x'
]
function printTicket(t,round) {
  // While Nora is at the desk, feed the ticket in front of the monitor.
  const x=round.requestVisible?157:201
  const feed=t===0?1:Math.min(1,round.printAge/.55)
  const y=76-Math.floor(feed*15)*2
  slab(x+3,73,33,11,'#675b89')
  slab(x+5,76,29,6,ink)
  c.save()
  c.beginPath()
  c.rect(x,40,39,39)
  c.clip()
  slab(x+6,y,27,35,white)
  box(x+9,y+3,15,2,'#a01e46')
  box(x+26,y+3,4,2,'#a01e46')
  sprite(x+9,y+7,bug)
  box(x+9,y+27,20,1,mauve)
  c.restore()
  slab(x,79,39,17,'#b9b4d2')
  box(x+2,80,35,2,white)
  box(x+3,84,4,3,feed<1?gold:pink)
  box(x+9,84,2,3,edge)
  slab(x+5,89,29,6,edge)
  box(x+8,91,23,2,ink)
}
function desk(t,round) {
  oval(31,137,232,9,edge)
  for(const x of [33,180,232]) slab(x,112,8,29,'#934e56')
  slab(24,108,225,10,'#9a4b51')
  box(25,109,223,4,'#e48862')
  box(25,109,223,1,'#ffc27e')
  slab(177,117,44,21,'#744055')
  for(let i=0;i<2;i++) {
    slab(179,118+i*9,40,10,'#a5585a',edge)
    box(195,121+i*9,9,2,edge)
  }
  // Monitor, keyboard, and sticky notes
  slab(160,95,9,12,'#625381')
  slab(148,104,32,4,'#8373a1')
  slab(132,60,68,40,'#534775')
  slab(135,63,62,33,'#171832')
  for(let i=0;i<3;i++) box(137+4*i,65,2,2,[pink,gold,mint][i])
  for(let i=0;i<8;i++) {
    const y=70+i*3
    box(138,y,2,1,'#706795')
    const x=143+(i%3)*3
    box(x,y,6+i%5,1,[pink,blue,gold][i%3])
    box(x+12,y,7+i*7%16,1,mint)
    if(i%2) box(x+12+8+i*7%16,y,4,1,white)
  }
  if(Math.floor(t*2)%2) box(174,91,2,2,white)
  for(const [x,y,col] of [[181,89,gold],[191,91,pink],[127,69,gold]]) {
    box(x,y,9,9,col)
    box(x+2,y+3,5,1,'#90535c')
    box(x+2,y+5,3,1,'#90535c')
  }
  slab(99,105,42,4,'#a78caa')
  for(let i=0;i<10;i++) box(100+i*4,104,3,2,white)
  if (round?.printing) printTicket(t,round)
  slab(224,97,8,8,white)
  slab(212,94,15,14,'#d7b6b2')
  box(214,95,11,2,'#613344')
  sprite(217,100,['pp.pp','ppppp','.ppp.','..p..'],1)
  for(let i=0;i<8;i++) box(218+Math.sin(i+t*2)*2,91-i*2,2,2,'#fff1cd88')
  // Anglepoise lamp
  slab(31,105,23,3,'#cc7450')
  for(let i=0;i<12;i++) {
    box(40-i,104-i*2,4,3,ink)
    box(29+i,81-i,4,3,ink)
  }
  oval(36,65,14,14,ink)
  oval(38,67,10,10,gold)
  for(let i=0;i<9;i++) box(42-i,72+i,9+i*2,1,'#ef8151')
  box(34,81,25,2,gold)
  box(39,83,15,2,white)
  glow(46,88,26,'#ffb94b83')
  plant(374,143,2)
}

export function draw(t, round, volume) {
  // Keep all 400×152 pixels of the original stage visible, even on portrait screens.
  const aspect=canvas.clientWidth && canvas.clientHeight ? canvas.clientWidth/canvas.clientHeight : 400/152
  const width=Math.max(400,Math.round(152*aspect))
  const height=Math.max(152,Math.round(400/aspect))
  if(canvas.width!==width) canvas.width=width
  if(canvas.height!==height) canvas.height=height
  const left=-Math.floor((width-400)/2), top=-Math.round((height-152)*.35)
  c.setTransform(1,0,0,1,-left,-top)
  const phase=round?.phase
  office(t,left,top)
  if(round?.dark) box(left,top,width,height,'#121449aa')
  if (round?.requestVisible) drawSupervisor(t)
  coder(t,volume,round?.panic)
  senior(t,phase,volume,round?.panic)
  desk(t,round)
  glow(149,82,38,'#57fadd25')
  if(phase==='success') {
    for(let i=0;i<width/4;i++)
      box(left+i*53%width,top+(i*19+t*48)%height,2,4,[pink,mint,gold,white][i%4])
  }
  if(phase==='crash'||phase==='noise') {
    box(135,63,62,33,'#ae2146')
    sprite(158,71,['ww....ww','.ww..ww.','..wwww..','...ww...','..wwww..','.ww..ww.','ww....ww'])
    glow(167,79,56,'#ff243748')
  }
  if(!round) star(231,31+Math.floor(t)%2,white)
}
