(() => {
  function enable() {
    document.querySelectorAll('[data-email-submit]').forEach(button => {
      if (!button.closest('form').hasAttribute('aria-busy')) button.disabled = false
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enable, { once: true })
  else enable()
  new MutationObserver(enable).observe(document.documentElement, { childList: true, subtree: true })

  document.addEventListener('submit', async event => {
    const form = event.target
    if (!form.matches('[data-portfolio-contact]')) return
    const { emailService, emailTemplate, emailPublicKey, portfolioContact } = form.dataset
    if (!emailService || !emailTemplate || !emailPublicKey) return
    event.preventDefault()
    const button = form.querySelector('button[type=submit]')
    if (button.disabled) return
    const status = form.querySelector('[role=status]')
    const fields = new FormData(form)
    const parameters = {
      site: portfolioContact,
      name: fields.get('name').trim(),
      email: fields.get('email').trim(),
      project_type: fields.get('projectType'),
      message: fields.get('message').trim()
    }
    if (!parameters.name || !parameters.message || fields.get('website')) {
      status.textContent = 'Enter your name and a message, or use the email link.'
      return
    }
    button.disabled = true
    form.setAttribute('aria-busy', 'true')
    status.textContent = 'Sending…'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailService,
          template_id: emailTemplate,
          user_id: emailPublicKey,
          template_params: parameters
        }),
        signal: controller.signal
      })
      if (!response.ok) throw new Error('Email service rejected the request')
      form.reset()
      status.textContent = 'Message sent. Thanks for getting in touch.'
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Your message is still here. Try again or use the email link.'
    } finally {
      clearTimeout(timeout)
      button.disabled = false
      form.removeAttribute('aria-busy')
    }
  })
})()
