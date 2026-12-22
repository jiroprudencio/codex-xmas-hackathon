const forms = {
  S: [62,127,96,126,63,3,127,126],
  H: [99,99,99,127,127,99,99,99],
  I: [63,63,12,12,12,12,63,63],
  P: [126,127,99,127,126,96,96,96],
  T: [63,63,12,12,12,12,12,12]
}
const pen = document.querySelector('#logo').getContext('2d')
for(const dy of [3,2,0]) {
  let x = 1
  for(const letter of 'SHHHIP IT') {
    if(letter === ' ') { x+=7; continue }
    const coral = x>95
    forms[letter].forEach((row,y)=>{
      pen.fillStyle = dy===3?'#080618':dy===2?coral?'#b93958':'#9b81ac':coral?'#ff776e':'#fff4dd'
      for(let i=0;i<7;i++) if(row & (64>>i)) pen.fillRect(x+i*2,3+y*2+dy,2,2)
    })
    x+=16
  }
}
pen.fillStyle='#ffca6f'
for(let i=0;i<7;i++) {
  pen.fillRect(138+i,9-i,3,2)
  pen.fillRect(141+i,13,2,2)
  pen.fillRect(139+i,17+Math.floor(i/2),2,2)
}
