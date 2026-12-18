export async function prototypeRequest(path, data) {
  try {
    const response = await fetch(
      '/api/prototype/' + path,
      data === undefined
        ? undefined
        : {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
          },
    )
    const result = await response.json()
    if (!response.ok) throw new Error(result.error)
    return result
  } catch (error) {
    if (error instanceof TypeError || error instanceof SyntaxError) throw new Error('Erro no banco')
    throw error
  }
}
