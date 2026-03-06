import { AuthCardLayout } from '@/modules/auth/components/AuthCardLayout'
import { MobileLogin } from '@/modules/auth/components/MobileLogin'
import { PhoneAndroidTwoTone } from '@mui/icons-material'

function MobileAuth() {
  return (
    <>
      <AuthCardLayout
        title='Mobile Authentication'
        subtitle='Enter your mobile number to continue'
        icon={<PhoneAndroidTwoTone />}
      >
        <MobileLogin />
      </AuthCardLayout>
    </>
  )
}

export default MobileAuth
