// Obtendo os elementos da página.
const agendaDate = document.getElementById("agenda-date")
const modal = document.getElementById("modal")
const form = document.querySelector("form")
const openButton = document.getElementById("open-modal")
const closeButton = document.getElementById("close-modal")

// Obtendo os campos do formulário.
const tutorInput = document.getElementById("tutor")
const petInput = document.getElementById("pet")
const phoneInput = document.getElementById("phone")
const serviceInput = document.getElementById("service")
const dateInput = document.getElementById("date")
const timeInput = document.getElementById("time")

// Faixas de horário de cada período.
const periods = [
  { id: "morning", start: "09:00", end: "12:00" },
  { id: "afternoon", start: "13:00", end: "18:00" },
  { id: "night", start: "19:00", end: "21:00" },
]

// Lista com todos os agendamentos.
let appointments = []

// Começa mostrando a agenda de hoje (formato AAAA-MM-DD).
agendaDate.value = new Date().toLocaleDateString("en-CA")

// Mudar a data troca a agenda exibida.
agendaDate.addEventListener("change", () => showAgenda())

// Abre o modal já com a data da agenda.
openButton.addEventListener("click", () => {
  form.reset()
  clearErrors()
  dateInput.value = agendaDate.value
  modal.showModal()
})

closeButton.addEventListener("click", () => modal.close())

// Fecha o modal ao clicar fora dele.
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.close()
  }
})

// O telefone não aceita letras.
phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/[^\d() -]/g, "")
})

// Captando o envio do formulário.
form.onsubmit = (event) => {
  event.preventDefault()
  clearErrors()

  if (!validate()) {
    return
  }

  appointments.push({
    id: Date.now(),
    tutor: tutorInput.value.trim(),
    pet: petInput.value.trim(),
    phone: phoneInput.value.trim(),
    service: serviceInput.value.trim(),
    date: dateInput.value,
    time: timeInput.value,
  })

  // Mostra a agenda do dia agendado.
  agendaDate.value = dateInput.value
  showAgenda()
  modal.close()
}

// Retorna o período do horário, ou undefined se estiver fora das faixas.
const findPeriod = (time) => periods.find((period) => time >= period.start && time <= period.end)

// Valida os campos e mostra a mensagem em cada um.
function validate() {
  const inputs = [tutorInput, petInput, phoneInput, serviceInput, dateInput, timeInput]

  inputs.forEach((input) => {
    if (input.value.trim() === "") {
      showError(input, "Preencha este campo.")
    }
  })

  // Nomes aceitam somente letras (com acentos), espaços, apóstrofo e hífen.
  const namePattern = /^[\p{L}' -]{2,}$/u

  const names = [tutorInput, petInput]

  names.forEach((input) => {
    const value = input.value.trim()

    if (value !== "" && !namePattern.test(value)) {
      showError(input, "Use apenas letras, com pelo menos 2.")
    }
  })

  // Não permite agendar em datas que já passaram.
  const today = new Date().toLocaleDateString("en-CA")

  if (dateInput.value !== "" && dateInput.value < today) {
    showError(dateInput, "Escolha hoje ou uma data futura.")
  }

  // Telefone com DDD tem 10 ou 11 números.
  const digits = phoneInput.value.replace(/\D/g, "")

  if (phoneInput.value.trim() !== "" && (digits.length < 10 || digits.length > 11)) {
    showError(phoneInput, "Informe o telefone com DDD.")
  }

  if (timeInput.value !== "") {
    // Não permite horário fora das faixas.
    if (!findPeriod(timeInput.value)) {
      showError(timeInput, "Escolha entre 09h-12h, 13h-18h ou 19h-21h.")
    }

    // Não permite dois agendamentos na mesma data e horário.
    const conflict = appointments.some(
      (item) => item.date === dateInput.value && item.time === timeInput.value
    )

    if (conflict) {
      showError(timeInput, "Já existe um agendamento neste horário.")
    }
  }

  // Foca no primeiro campo com erro.
  const firstInvalid = form.querySelector(".invalid input, .invalid textarea")

  if (firstInvalid) {
    firstInvalid.focus()
    return false
  }

  return true
}

// Mostra a mensagem de erro abaixo do campo.
function showError(input, message) {
  const field = input.closest(".field")

  field.classList.add("invalid")
  field.querySelector("small").textContent = message
}

// Limpa todas as mensagens de erro.
function clearErrors() {
  form.querySelectorAll(".field").forEach((field) => {
    field.classList.remove("invalid")
    field.querySelector("small").textContent = ""
  })
}

// Exibe os agendamentos da data escolhida, em ordem de horário.
function showAgenda() {
  periods.forEach((period) => (document.getElementById(period.id).textContent = ""))

  appointments
    .filter((item) => item.date === agendaDate.value)
    .sort((a, b) => a.time.localeCompare(b.time))
    .forEach((item) => {
      const list = document.getElementById(findPeriod(item.time).id)
      list.append(createItem(item))
    })
}

// Cria a linha de um agendamento.
function createItem(item) {
  const li = document.createElement("li")

  const time = document.createElement("strong")
  time.textContent = item.time

  const names = document.createElement("span")
  const pet = document.createElement("strong")
  pet.textContent = item.pet
  names.append(pet, ` / ${item.tutor}`)

  const description = document.createElement("span")
  description.classList.add("description")
  description.textContent = item.service

  const removeButton = document.createElement("button")
  removeButton.type = "button"
  removeButton.classList.add("remove")
  removeButton.textContent = "Remover agendamento"

  // Remove o agendamento imediatamente.
  removeButton.addEventListener("click", () => {
    appointments = appointments.filter((appointment) => appointment.id !== item.id)
    showAgenda()
  })

  li.append(time, names, description, removeButton)

  return li
}
