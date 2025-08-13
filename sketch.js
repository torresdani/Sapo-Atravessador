// Variáveis do jogo
let jogador;
let obstaculos = [];
let jogoAtivo = false;
let venceu = false;
let perdeu = false;
let botaoInicio, botaoReiniciar;
let pontuacao = 0;
let recorde = 0;
let faseAtual = 1;
let tempoVitoria = 0;
let tempoInicioFase = 0;
let tempoBonus = 0;

function setup() {
  createCanvas(600, 400);
  textAlign(CENTER, CENTER);
  criarBotoes();
  jogador = new Sapo();
  
  // Carregar recorde do localStorage
  recorde = localStorage.getItem("recorde") ? parseInt(localStorage.getItem("recorde")) : 0;
}

function draw() {
  background(100, 200, 255); // Céu

  desenharRio();

  if (!jogoAtivo) {
    mostrarMenuInicial();
    if (venceu) mostrarMensagemVitoria();
    if (perdeu) mostrarMensagemDerrota();
    return;
  }

  // Mostrar fase atual grande no centro durante os primeiros 2 segundos
  if (millis() - tempoInicioFase < 2000) {
    mostrarFaseAtual();
  }

  // Atualizar obstáculos
  for (let o of obstaculos) {
    o.mover();
    o.mostrar();

    if (o.colidiu(jogador)) {
      perdeu = true;
      jogoAtivo = false;
      botaoReiniciar.html("Tentar Novamente");
      botaoReiniciar.show();
      
      if (pontuacao > recorde) {
        recorde = pontuacao;
        localStorage.setItem("recorde", recorde.toString());
      }
    }
  }

  jogador.mostrar();

  // Verificar vitória
  if (jogador.y <= 50 + jogador.tam/2 && !perdeu) {
    venceu = true;
    jogoAtivo = false;
    
    let tempoDecorrido = millis() - tempoInicioFase;
    tempoBonus = max(5000 - tempoDecorrido, 0) / 1000;
    pontuacao += faseAtual * 10 + floor(tempoBonus);
    
    tempoVitoria = millis();
    botaoReiniciar.html("Próxima Fase");
    botaoReiniciar.show();
  }

  mostrarInformacoesJogo();
}

// Função para exibir a fase atual grande no centro da tela
function mostrarFaseAtual() {
  push();
  fill(255, 255, 0, 200 - (millis() - tempoInicioFase)/10);
  textSize(60);
  text("Fase " + faseAtual, width/2, height/2);
  pop();
}

function keyPressed() {
  if (!jogoAtivo) return;

  if (keyCode === UP_ARROW) jogador.mover(0, -50);
  else if (keyCode === DOWN_ARROW) jogador.mover(0, 50);
  else if (keyCode === LEFT_ARROW) jogador.mover(-50, 0);
  else if (keyCode === RIGHT_ARROW) jogador.mover(50, 0);
}

function criarBotoes() {
  botaoInicio = createButton("Iniciar Jogo");
  botaoInicio.position(width/2 - 100, height/2 + 80);
  botaoInicio.size(200, 40);
  botaoInicio.style("font-size", "18px");
  botaoInicio.mousePressed(iniciarJogo);

  botaoReiniciar = createButton("Próxima Fase");
  botaoReiniciar.position(width/2 - 100, height/2 + 80);
  botaoReiniciar.size(200, 40);
  botaoReiniciar.style("font-size", "18px");
  botaoReiniciar.mousePressed(reiniciarJogo);
  botaoReiniciar.hide();
}

function iniciarJogo() {
  jogoAtivo = true;
  venceu = false;
  perdeu = false;
  faseAtual = 1;
  pontuacao = 0;
  jogador = new Sapo();
  iniciarObstaculos();
  botaoInicio.hide();
  botaoReiniciar.hide();
  tempoInicioFase = millis();
}

function reiniciarJogo() {
  if (venceu) {
    faseAtual++;
  } else {
    faseAtual = 1;
    pontuacao = 0;
  }
  
  jogoAtivo = true;
  venceu = false;
  perdeu = false;
  jogador = new Sapo();
  iniciarObstaculos();
  botaoReiniciar.hide();
  tempoInicioFase = millis();
}

function mostrarMenuInicial() {
  fill(0);
  textSize(32);
  text("🐸 Sapo Atravessador 🐸", width / 2, 80);
  
  textSize(18);
  text("Use as setas do teclado para mover o sapo.", width / 2, 140);
  text("Desvie dos obstáculos e chegue ao topo!", width / 2, 170);
  text("Cada fase fica mais difícil!", width / 2, 200);
  
  textSize(20);
  fill(255, 215, 0);
  text("Recorde: " + recorde, width / 2, 240);
  
  if (venceu || perdeu) {
    fill(perdeu ? color(200, 0, 0) : color(0, 180, 0));
    textSize(24);
    text("Pontuação: " + pontuacao, width / 2, 280);
  }
}

function desenharRio() {
  fill(0, 100, 200);
  rect(0, 50, width, height - 100);

  fill(0, 150, 0);
  rect(0, 0, width, 50);
  rect(0, height - 50, width, 50);
}

function mostrarInformacoesJogo() {
  fill(0);
  textSize(16);
  text("Pontuação: " + pontuacao, width - 80, 30);
  text("Fase: " + faseAtual, width - 80, 50);
  
  let tempo = (millis() - tempoInicioFase) / 1000;
  text("Tempo: " + tempo.toFixed(1) + "s", width - 80, 70);
  
  if (jogador.y < 150) {
    fill(0, 200, 0);
    text("Continue! Você está perto!", width/2, 20);
  }
}

function mostrarMensagemVitoria() {
  fill(0, 180, 0);
  textSize(28);
  text("🎉 Fase " + faseAtual + " Completa!", width / 2, height/2 - 40);
  
  textSize(20);
  text("Pontos: +" + (faseAtual * 10 + floor(tempoBonus)), width / 2, height/2);
  text("Bônus por tempo: +" + floor(tempoBonus), width / 2, height/2 + 20);
}

function mostrarMensagemDerrota() {
  fill(200, 0, 0);
  textSize(32);
  text("💥 Fase " + faseAtual + " Falhou!", width / 2, height/2 - 40);
  
  fill(0);
  textSize(20);
  text("Pontuação alcançada: " + pontuacao, width / 2, height/2 + 20);
}

class Sapo {
  constructor() {
    this.resetar();
    this.tam = 30;
  }
  
  resetar() {
    this.x = width / 2;
    this.y = height - 40;
  }

  mostrar() {
    if (this.y <= 100) {
      fill(255, 255, 0);
      ellipse(this.x, this.y, this.tam * 1.2);
    } else {
      fill(0, 200, 0);
      ellipse(this.x, this.y, this.tam);
    }
    
    fill(0);
    ellipse(this.x - 5, this.y - 5, 5, 5);
    ellipse(this.x + 5, this.y - 5, 5, 5);
    arc(this.x, this.y + 5, 10, 5, 0, PI);
  }

  mover(dx, dy) {
    let novoX = this.x + dx;
    let novoY = this.y + dy;
    
    if (novoX > this.tam/2 && novoX < width - this.tam/2) {
      this.x = novoX;
    }
    if (novoY > this.tam/2 && novoY < height - this.tam/2) {
      this.y = novoY;
    }
  }
}

class Obstaculo {
  constructor(x, y, vel, tipo) {
    this.x = x;
    this.y = y;
    this.largura = 60;
    this.altura = 30;
    this.vel = vel;
    this.tipo = tipo;
    this.offset = random(100);
  }

  mostrar() {
    if (this.tipo === 1) {
      fill(255, 100, 100);
      ellipse(this.x, this.y, this.largura, this.altura);
      let dir = this.vel > 0 ? 1 : -1;
      triangle(
        this.x - dir*this.largura/2, this.y,
        this.x - dir*this.largura/2 - dir*20, this.y - this.altura/2,
        this.x - dir*this.largura/2 - dir*20, this.y + this.altura/2
      );
      fill(0);
      ellipse(this.x + dir*10, this.y - 5, 5);
    } 
    else if (this.tipo === 2) {
      fill(139, 69, 19);
      rect(this.x, this.y, this.largura, this.altura);
    } 
    else {
      fill(0, 150, 100);
      ellipse(this.x, this.y, this.largura, this.altura);
      fill(0, 100, 70);
      beginShape();
      vertex(this.x - 20, this.y);
      vertex(this.x - 10, this.y - 10);
      vertex(this.x + 10, this.y - 10);
      vertex(this.x + 20, this.y);
      vertex(this.x + 10, this.y + 10);
      vertex(this.x - 10, this.y + 10);
      endShape(CLOSE);
    }
    
    if (frameCount % 20 === 0) {
      this.offset = random(100);
    }
  }

  mover() {
    this.x += this.vel;
    if (this.x > width + this.largura) this.x = -this.largura;
    if (this.x < -this.largura) this.x = width + this.largura;
    
    this.y += sin(frameCount * 0.05 + this.offset) * 0.3;
  }

  colidiu(sapo) {
    let distancia = dist(sapo.x, sapo.y, this.x, this.y);
    
    if (this.tipo === 1) {
      let dx = (sapo.x - this.x) / (this.largura/2);
      let dy = (sapo.y - this.y) / (this.altura/2);
      return dx*dx + dy*dy <= 1;
    } 
    else {
      return (
        sapo.x > this.x - this.largura/2 &&
        sapo.x < this.x + this.largura/2 &&
        sapo.y > this.y - this.altura/2 &&
        sapo.y < this.y + this.altura/2
      );
    }
  }
}

function iniciarObstaculos() {
  obstaculos = [];
  let numObstaculos = min(3 + faseAtual, 8);
  
  for (let i = 0; i < numObstaculos; i++) {
    let y = 80 + i * ((height - 160) / numObstaculos);
    let velocidadeBase = 1 + faseAtual * 0.3;
    let direcao = random([-1, 1]);
    let vel = random(velocidadeBase, velocidadeBase * 1.5) * direcao;
    
    let tipo;
    if (faseAtual < 3) tipo = 1;
    else if (faseAtual < 5) tipo = random([1, 2]);
    else tipo = floor(random(1, 4));
    
    obstaculos.push(new Obstaculo(random(width), y, vel, tipo));
  }
  
  if (faseAtual > 5) {
    for (let i = 0; i < faseAtual - 4; i++) {
      let y = 80 + (i * 60) % (height - 160);
      obstaculos.push(new Obstaculo(
        (i % 2 === 0) ? 0 : width, 
        y, 
        (i % 2 === 0) ? 2 + faseAtual*0.2 : -2 - faseAtual*0.2,
        1
      ));
    }
  }
}