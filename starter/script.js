const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  try {
    const response = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory.map(msg => ({
          role: msg.sender === 'bot' ? 'model' : 'user',
          text: msg.text
        }))
      }),
    });

    const data = await response.json();

    if (data.result) {
      appendMessage('bot', data.result);
    } else if (data.error) {
      appendMessage('bot', `Error: ${data.error}`);
    }

  } catch (error) {
    console.error('Error communicating with backend:', error);
    appendMessage('bot', 'Error: Could not connect to the backend.');
  }
});

function appendMessage(sender, text) {
  conversationHistory.push({ sender, text });

  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.innerHTML = text
  .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
  .replace(/\n/g, '<br>');

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}