import defaultSettings from '@/settings'

const title = defaultSettings.title || '智能优化与学习实验室'

export default function getPageTitle(pageTitle) {
  if (pageTitle) {
    return `${pageTitle} - ${title}`
  }
  return `${title}`
}
