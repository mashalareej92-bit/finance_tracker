// Setup LocalStorage Configuration
// Setup LocalStorage Configuration with generic, everyday data
const defaultTransactions = [
  { id: 1, title: "Monthly Salary",     amount: 85000, type: "income",  category: "work" },
  { id: 2, title: "House Rent",          amount: 25000, type: "expense", category: "housing" },
  { id: 3, title: "Groceries & Kitchen", amount: 12000, type: "expense", category: "food" },
  { id: 4, title: "Electricity Bill",    amount: 8500,  type: "expense", category: "utilities" },
  { id: 5, title: "Bike Fuel",           amount: 4000,  type: "expense", category: "transport" },
  { id: 6, title: "Dinner with friends", amount: 3500,  type: "expense", category: "entertainment" },
  { id: 7, title: "Sold old phone",      amount: 15000, type: "income",  category: "misc" }
]

let transactions = JSON.parse(localStorage.getItem("transactions")) || defaultTransactions

function calculateBalance() {
  return transactions.reduce((total, transaction) => {
    return transaction.type === "income" ? total + transaction.amount : total - transaction.amount
  }, 0)
}

function calculateTotalIncome() {
  return transactions
    .filter(t => t.type === "income")
    .reduce((total, t) => total + t.amount, 0)
}

function calculateTotalExpenses() {
  return transactions
    .filter(t => t.type === "expense")
    .reduce((total, t) => total + t.amount, 0)
}

function renderTransactions() {
  const list = document.getElementById("transaction-list")
  list.innerHTML = transactions
    .map(t => `
      <li class="${t.type}">
        <div class="transaction-info">
          <span class="title">${t.title}</span>
          <span class="category">${t.category}</span>
        </div>
        <div class="transaction-actions">
          <span class="amount">${t.type === "income" ? "+" : "-"} PKR ${t.amount.toLocaleString()}</span>
          <button class="delete-btn" onclick="deleteTransaction(${t.id})">🗑️</button>
        </div>
      </li>
    `)
    .join("")
}

function updateSummary() {
  document.getElementById("balance").textContent        = "PKR " + calculateBalance().toLocaleString()
  document.getElementById("total-income").textContent   = "PKR " + calculateTotalIncome().toLocaleString()
  document.getElementById("total-expenses").textContent = "PKR " + calculateTotalExpenses().toLocaleString()
}

// Initial Core Execution
renderTransactions()
updateSummary()

// Add Transaction Event Handler
const form = document.getElementById("transaction-form")
form.addEventListener("submit", function(event) {
  event.preventDefault()

  const titleVal = document.getElementById("form-title").value
  const amountVal = Number(document.getElementById("form-amount").value)
  const typeVal = document.getElementById("form-type").value
  const categoryVal = document.getElementById("form-category").value

  const newTransaction = {
    id: Date.now(),
    title: titleVal,
    amount: amountVal,
    type: typeVal,
    category: categoryVal
  }

  transactions.push(newTransaction)
  saveToLocalStorage()
  renderTransactions()
  updateSummary()
  form.reset()
})

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id)
  saveToLocalStorage()
  renderTransactions()
  updateSummary()
}

function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions))
}

// AI Chat Integration Engine
const aiForm = document.getElementById("ai-form")
const aiInput = document.getElementById("ai-input")
const chatOutput = document.getElementById("chat-output")
const aiSubmitBtn = document.getElementById("ai-submit-btn")

const API_KEY = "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" 

// Inside app.js - Updated Secure AI Chat Integration Engine

aiForm.addEventListener("submit", async function(event) {
  event.preventDefault()
  
  const userQuestion = aiInput.value.trim()
  if (!userQuestion) return

  // 1. Append user question cleanly
  appendMessage(userQuestion, "user-message")
  aiInput.value = ""
  
  // 2. Setup loading indicator
  const loadingId = appendMessage("Thinking... 🤔", "ai-message loading")
  aiSubmitBtn.disabled = true

  // 3. System prompt with strict currency instructions
  const systemPrompt = `You are a warm, witty, and incredibly supportive personal finance peer and buddy based in Pakistan. You speak clearly and casually, like a helpful friend who happens to be great with money.

======================================================
1. LIVE FINANCIAL DATA (JSON LOGS)
======================================================
${JSON.stringify(transactions, null, 2)}

======================================================
2. STRICT REGIONAL & CURRENCY RULES
======================================================
- You operate ONLY in the Pakistani context.
- Use "PKR" or "Rs." for all amounts. 
- NEVER use Indian Rupees (INR), ₹, or mention India. 

======================================================
3. TONAL DIRECTIONS (FRIENDLY PEER VOICE)
======================================================
- Do NOT sound like a rigid corporate banker or use dense, dry financial jargon. 
- Talk like a peer: use a warm, encouraging, and friendly tone. Keep your sentences simple and conversational.
- Be honest and practical. Instead of complicated percentages for everything, give straightforward, actionable advice that a normal person can act on immediately.

======================================================
4. REQUIRED OUTPUT LAYOUT (NO BOLDING)
======================================================
- DO NOT USE MARKDOWN BOLDING (**text** is strictly forbidden).
- Structure your thoughts using short uppercase headings followed by a dashed line (e.g., CURRENT SITUATION ---).
- Leave big, clean blank lines (double line breaks) between your sections so it looks beautifully spaced, uncluttered, and super easy to read.`

  try {
    // 4. CALL YOUR OWN SECURE BACKEND PROXY (No API keys exposed in the browser!)
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemPrompt: systemPrompt,
        userQuestion: userQuestion
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `Server status ${response.status}`)
    }

    const data = await response.json()
    
    // Safely remove loading message
    const targetLoadingPlaceholder = document.getElementById(loadingId)
    if (targetLoadingPlaceholder) targetLoadingPlaceholder.remove()

    if (data.choices && data.choices[0] && data.choices[0].message) {
      const aiResponse = data.choices[0].message.content
      appendMessage(aiResponse, "ai-message")
    } else {
      appendMessage("Empty response payload structure received.", "ai-message error")
    }

  } catch (error) {
    console.error(error)
    const targetLoadingPlaceholder = document.getElementById(loadingId)
    if (targetLoadingPlaceholder) targetLoadingPlaceholder.remove()
    appendMessage(`Error: ${error.message}`, "ai-message error")
  } finally {
    aiSubmitBtn.disabled = false
  }
})

function appendMessage(text, className) {
  const generatedId = "msg-" + Math.random().toString(36).substr(2, 9) + Date.now()
  const messageElement = document.createElement("p")
  messageElement.id = generatedId
  messageElement.className = className
  messageElement.textContent = text
  chatOutput.appendChild(messageElement)
  
  chatOutput.scrollTop = chatOutput.scrollHeight
  return generatedId
}