import {render} from '@testing-library/react-native'
import {App} from '@/app/App'

// oxlint-disable-next-line sonarjs/assertions-in-tests jest/expect-expect
test('renders correctly', () => {
  render(<App />)
})
