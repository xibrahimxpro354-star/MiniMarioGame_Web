const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');

const jumpSound = document.getElementById('jumpSound');
const coinSound = document.getElementById('coinSound');
const hitSound = document.getElementById('hitSound');

canvas.width = 800;
canvas.height = 400;

let score = 0;
let level = 1;

// اللاعب
const player = {
    x: 50, y: 300, width: 40, height: 50, color: 'red',
    velocityY: 0, jumpPower: 12, gravity: 0.6, grounded: false
};

// المراحل
let stages = [
    {
        platforms: [
            {x:0, y:350, width:800, height:50},
            {x:200, y:250, width:100, height:20},
            {x:400, y:200, width:150, height:20},
            {x:600, y:300, width:100, height:20}
        ],
        coins: [
            {x:220, y:220, width:15, height:15, color:'yellow'},
            {x:430, y:170, width:15, height:15, color:'yellow'},
            {x:620, y:270, width:15, height:15, color:'yellow'}
        ],
        enemies: [
            {x:300, y:310, width:40, height:40, color:'purple', dir:1, speed:2},
            {x:500, y:160, width:40, height:40, color:'purple', dir:1, speed:1.5}
        ],
        boss: {x:700, y:300, width:60, height:60, color:'black', dir:-1, speed:1.5, alive:true}
    }
];

let currentStage = 0;

const keys = {};
document.addEventListener('keydown', (e)=>{ keys[e.code]=true; });
document.addEventListener('keyup', (e)=>{ keys[e.code]=false; });

function update() {
    const stage = stages[currentStage];

    // حركة اللاعب
    if(keys['ArrowRight']) player.x += 5;
    if(keys['ArrowLeft']) player.x -= 5;
    if(keys['ArrowUp'] && player.grounded){ player.velocityY = -player.jumpPower; player.grounded = false; jumpSound.play(); }
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    // الاصطدام بالمنصات
    player.grounded = false;
    stage.platforms.forEach(p=>{
        if(player.x < p.x + p.width &&
           player.x + player.width > p.x &&
           player.y < p.y + p.height &&
           player.y + player.height > p.y){
               player.y = p.y - player.height;
               player.velocityY = 0;
               player.grounded = true;
           }
    });

    // جمع العملات
    stage.coins = stage.coins.filter(c=>{
        if(player.x < c.x + c.width &&
           player.x + player.width > c.x &&
           player.y < c.y + c.height &&
           player.y + player.height > c.y){
               score += 10;
               scoreElement.innerText = 'النقاط: ' + score;
               coinSound.play();
               return false;
           }
        return true;
    });

    // حركة الأعداء
    stage.enemies.forEach(e=>{
        e.x += e.speed * e.dir;
        if(e.x < 0 || e.x + e.width > canvas.width) e.dir *= -1;
        if(player.x < e.x + e.width &&
           player.x + player.width > e.x &&
           player.y < e.y + e.height &&
           player.y + player.height > e.y){
               hitSound.play();
               alert('لقد خسرت! إعادة اللعبة');
               location.reload();
           }
    });

    // حركة الزعيم
    const b = stage.boss;
    if(b.alive){
        b.x += b.speed * b.dir;
        if(b.x < 600 || b.x + b.width > 780) b.dir *= -1;
        // اصطدام اللاعب بالزعيم
        if(player.x < b.x + b.width &&
           player.x + player.width > b.x &&
           player.y < b.y + b.height &&
           player.y + player.height > b.y){
               hitSound.play();
               alert('لقد خسرت أمام الزعيم! إعادة اللعبة');
               location.reload();
           }
    }

    // إنهاء المرحلة
    if(stage.coins.length === 0 && b.alive === false){
        level++;
        levelElement.innerText = 'المرحلة: ' + level;
        alert('تهانينا! الانتقال للمرحلة التالية');
        // إعادة تعيين اللاعب
        player.x = 50; player.y = 300;
        player.velocityY = 0;
        currentStage = (currentStage + 1) % stages.length;
    }

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const stage = stages[currentStage];
    // رسم المنصات
    ctx.fillStyle = 'green';
    stage.platforms.forEach(p=>{ ctx.fillRect(p.x, p.y, p.width, p.height); });
    // رسم العملات
    stage.coins.forEach(c=>{ ctx.fillStyle = c.color; ctx.fillRect(c.x, c.y, c.width, c.height); });
    // رسم الأعداء
    stage.enemies.forEach(e=>{ ctx.fillStyle = e.color; ctx.fillRect(e.x, e.y, e.width, e.height); });
    // رسم الزعيم
    const b = stage.boss;
    if(b.alive) ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.width, b.height);
    // رسم اللاعب
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

update();