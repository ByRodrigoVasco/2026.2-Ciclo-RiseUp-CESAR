// Obtendo os elementos da página.
const form = document.querySelector("form")
const newItem = document.getElementById("new-item")
const list = document.getElementById("list")
const alertBox = document.getElementById("alert")
const alertMessage = document.getElementById("alert-message")
const closeAlert = document.getElementById("close-alert")

// Guarda o temporizador do alerta para poder reiniciá-lo.
let alertTimeout

// Captando o evento de submit (enviar) do formulário.
form.onsubmit = (event) => {
  event.preventDefault()

  // Remove os espaços do início e do fim do texto digitado.
  const itemName = newItem.value.trim()

  // Se o campo estiver vazio, exibe uma mensagem amigável e não adiciona.
  if (itemName === "") {
    showAlert("Digite o nome do item antes de adicionar.")
    newItem.focus()
    return
  }

  addItem(itemName)

  // Limpa o campo e volta o foco para ele.
  newItem.value = ""
  newItem.focus()
}

// Função para adicionar um novo item na lista.
function addItem(name) {
  // Cria o item da lista.
  const item = document.createElement("li")

  // Cria o label com o checkbox e o nome do item.
  const label = document.createElement("label")

  const checkbox = document.createElement("input")
  checkbox.type = "checkbox"

  const span = document.createElement("span")
  span.textContent = name

  label.append(checkbox, span)

  // Cria o botão de remover com o ícone de lixeira.
  const removeButton = document.createElement("button")
  removeButton.classList.add("remove")
  removeButton.title = "Remover item"

  const trashIcon = document.createElement("img")
  trashIcon.src = "./assets/trash.svg"
  trashIcon.alt = "Remover item"

  removeButton.append(trashIcon)

  // Junta tudo e adiciona no final da lista.
  item.append(label, removeButton)
  list.append(item)
}

// Captando os cliques na lista para remover itens.
list.addEventListener("click", (event) => {
  // Verifica se o clique foi no botão de remover (ou no ícone dentro dele).
  const removeButton = event.target.closest(".remove")

  if (removeButton) {
    removeButton.closest("li").remove()
    showAlert("O item foi removido da lista")
  }
})

// Função para exibir o alerta na parte inferior.
function showAlert(message) {
  alertMessage.textContent = message
  alertBox.classList.add("show-alert")

  // Esconde o alerta automaticamente depois de 3 segundos.
  clearTimeout(alertTimeout)
  alertTimeout = setTimeout(hideAlert, 3000)
}

// Função para esconder o alerta.
function hideAlert() {
  alertBox.classList.remove("show-alert")
}

// Fecha o alerta ao clicar no X.
closeAlert.addEventListener("click", hideAlert)
