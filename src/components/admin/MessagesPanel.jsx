import { apiRequest } from '../../api'

function MessagesPanel({ messages, setMessages, token }) {
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return
    try {
      await apiRequest(`/messages/${id}`, { method: 'DELETE', token })
      setMessages(messages.filter((message) => message.id !== id))
    } catch (err) {
      window.alert(err.message)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-primary">Messages</h2>

      {messages.length === 0 && <p className="mt-6 text-slate-600">No messages yet.</p>}

      <div className="mt-6 space-y-4">
        {messages.map((message) => (
          <article key={message.id} className="rounded-xl bg-white p-5 shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-primary">{message.name}</p>
                <a href={`mailto:${message.email}`} className="text-sm text-slate-500 hover:underline">
                  {message.email}
                </a>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-400">{message.created_at}</span>
                <button type="button" onClick={() => handleDelete(message.id)} className="text-sm font-semibold text-red-600 hover:underline">
                  Delete
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-line text-slate-700">{message.message}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export default MessagesPanel
