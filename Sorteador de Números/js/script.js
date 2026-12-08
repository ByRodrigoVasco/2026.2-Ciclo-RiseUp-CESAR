// Limite de números por sorteio, para manter o resultado legível.
const MAX_QUANTITY = 100

// Duração da animação de cada número (igual à do CSS, em milissegundos).
const ANIMATION_TIME = 1000

// Obtendo os elementos do formulário.
const form = document.querySelector("form")
const quantityInput = document.getElementById("quantity")
const minInput = document.getElementById("min")
const maxInput = document.getElementById("max")
const noRepeat = document.getElementById("no-repeat")
const errorMessage = document.getElementById("error")

// Obtendo os elementos do resultado.
const drawSection = document.getElementById("draw")
const drawAgainButton = document.getElementById("draw-again")
const backButton = document.getElementById("back")
const resultCount = document.getElementById("result-count")
const numbersList = document.getElementById("numbers")

// Contador de sorteios realizados.
let drawCount = 0

// Guarda os dados do último sorteio para o "Sortear novamente".
let lastDraw = null

// Captando o evento de submit (enviar) do formulário.
form.onsubmit = (event) => {
  event.preventDefault()

  // Limpa os erros do sorteio anterior.
  clearErrors()

  // Valida os campos antes de sortear.
  const values = validate()

  if (!values) {
    return
  }

  // Guarda os dados e realiza o sorteio.
  lastDraw = { ...values, unique: noRepeat.checked }
  draw()
}

// Sorteia novamente com os mesmos dados.
drawAgainButton.addEventListener("click", draw)

// Volta para o formulário para alterar os números.
backButton.addEventListener("click", () => {
  drawSection.classList.remove("show-result")
  quantityInput.focus()
})

// Sorteia os números com os dados guardados e exibe o resultado.
function draw() {
  const { quantity, min, max, unique } = lastDraw

  const numbers = drawNumbers(quantity, min, max, unique)
  showResult(numbers, min, max)
}

// Valida os campos e retorna os valores, ou null se algo estiver errado.
function validate() {
  const inputs = [quantityInput, minInput, maxInput]

  // Não permite campos vazios.
  const emptyInputs = inputs.filter((input) => input.value.trim() === "")

  if (emptyInputs.length > 0) {
    return showError("Preencha todos os campos para sortear.", emptyInputs)
  }

  const quantity = Number(quantityInput.value)
  const min = Number(minInput.value)
  const max = Number(maxInput.value)

  // Aceita somente números inteiros.
  const notIntegers = inputs.filter((input) => !Number.isInteger(Number(input.value)))

  if (notIntegers.length > 0) {
    return showError("Use apenas números inteiros, sem vírgula.", notIntegers)
  }

  // A quantidade precisa ser pelo menos 1.
  if (quantity < 1) {
    return showError("Escolha sortear pelo menos 1 número.", [quantityInput])
  }

  // Limita a quantidade para o resultado continuar organizado.
  if (quantity > MAX_QUANTITY) {
    return showError(`Você pode sortear no máximo ${MAX_QUANTITY} números por vez.`, [quantityInput])
  }

  // O valor máximo deve ser maior que o mínimo.
  if (max <= min) {
    return showError("O valor de \"Até\" precisa ser maior que o de \"De\".", [minInput, maxInput])
  }

  // Sem repetição, não dá para sortear mais números do que existem no intervalo.
  const range = max - min + 1

  if (noRepeat.checked && quantity > range) {
    return showError(
      `Sem repetir, só existem ${range} números entre ${min} e ${max}. Diminua a quantidade ou aumente o intervalo.`,
      [quantityInput]
    )
  }

  return { quantity, min, max }
}

// Exibe a mensagem de erro e destaca os campos com problema.
function showError(message, inputs) {
  errorMessage.textContent = message

  inputs.forEach((input) => input.classList.add("invalid"))
  inputs[0].focus()

  return null
}

// Remove a mensagem de erro e o destaque dos campos.
function clearErrors() {
  errorMessage.textContent = ""

  form.querySelectorAll(".invalid").forEach((input) => input.classList.remove("invalid"))
}

// Sorteia um número inteiro entre min e max (incluindo os dois).
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// Sorteia a quantidade de números pedida, com ou sem repetição.
function drawNumbers(quantity, min, max, unique) {
  // Sem repetição: o Set guarda cada número uma única vez.
  if (unique) {
    const numbers = new Set()

    while (numbers.size < quantity) {
      numbers.add(randomNumber(min, max))
    }

    return [...numbers]
  }

  // Com repetição: sorteia cada número de forma independente.
  const numbers = []

  for (let i = 0; i < quantity; i++) {
    numbers.push(randomNumber(min, max))
  }

  return numbers
}

// Exibe os números sorteados com animação.
function showResult(numbers, min, max) {
  drawCount++

  // Atualiza o subtítulo com a quantidade de sorteios realizados.
  resultCount.textContent = `${drawCount}º resultado`

  // Limpa o resultado anterior e troca o formulário pela área de resultado.
  numbersList.innerHTML = ""
  drawSection.classList.add("show-result")

  // Desabilita os botões enquanto a animação acontece.
  drawAgainButton.disabled = true
  backButton.disabled = true

  // Tempo entre a entrada de um número e do próximo.
  // Até 10 números, um de cada vez; acima disso fica mais rápido para não demorar.
  const delay = numbers.length <= 10 ? 700 : Math.max(60, 3000 / numbers.length)

  numbers.forEach((number, index) => {
    setTimeout(() => {
      const item = document.createElement("li")
      numbersList.append(item)

      // Animação de "roleta": mostra números aleatórios antes do resultado.
      rollNumber(item, number, min, max)

      // Reabilita os botões quando a animação do último número terminar.
      if (index === numbers.length - 1) {
        setTimeout(() => {
          drawAgainButton.disabled = false
          backButton.disabled = false
        }, ANIMATION_TIME)
      }
    }, index * delay)
  })

  // Rola a tela até o resultado no celular.
  drawSection.scrollIntoView({ behavior: "smooth", block: "nearest" })
}

// Troca o número exibido várias vezes (enquanto o losango gira) até parar no número sorteado.
function rollNumber(item, finalNumber, min, max) {
  let rolls = 0

  const interval = setInterval(() => {
    item.textContent = randomNumber(min, max)
    rolls++

    if (rolls >= 10) {
      clearInterval(interval)
      item.textContent = finalNumber
    }
  }, 50)
}
