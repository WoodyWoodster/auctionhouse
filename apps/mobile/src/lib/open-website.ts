import * as WebBrowser from 'expo-web-browser'
import { absoluteUrl, type WebPath } from './config'

export function openWebsite(path: WebPath): Promise<unknown> {
  return WebBrowser.openBrowserAsync(absoluteUrl(path))
}
