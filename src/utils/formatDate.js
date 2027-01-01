export function formatDate(iso, separator = '.') {
    if(!iso) return ''
    const [y, m, d] = iso.split('-')
    return [d, m, y].join(separator)
}