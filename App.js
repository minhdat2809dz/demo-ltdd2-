import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import SplashScreen from './src/screens/SplashScreen';
import Onboarding1Screen from './src/screens/Onboarding1Screen';
import Onboarding2Screen from './src/screens/Onboarding2Screen';
import Onboarding3Screen from './src/screens/Onboarding3Screen';
import SignInScreen from './src/screens/SignInScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import MenuWhiteScreen from './src/screens/MenuWhiteScreen';
import EventDetailsScreen from './src/screens/EventDetailsScreen';
import MapViewScreen from './src/screens/MapViewScreen';
import EventsScreen from './src/screens/EventsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import MenuInfoScreen from './src/screens/MenuInfoScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import { demoMessages } from './src/demoMessages';
import { demoBookmarkIds, upcomingEvents } from './src/events';

export default function App() {
  // Luôn khởi đầu từ màn hình Splash theo đúng trình tự từ đầu đến cuối
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [registeredUser, setRegisteredUser] = useState(null);
  const [profileEmail, setProfileEmail] = useState('');
  const [eventDetails, setEventDetails] = useState(null);
  const [profileBackScreen, setProfileBackScreen] = useState('home');
  const [menuPage, setMenuPage] = useState(null);
  const [menuPageBackScreen, setMenuPageBackScreen] = useState('menuWhite');
  const [bookmarkedIds, setBookmarkedIds] = useState(demoBookmarkIds);
  const [readMessageIds, setReadMessageIds] = useState([]);
  const [pinLocationOnMapOpen, setPinLocationOnMapOpen] = useState(false);
  const profileName = registeredUser?.email === profileEmail ? registeredUser?.fullName : undefined;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const color = currentScreen === 'home' ? '#453BE5' : '#FFFFFF';
    document.documentElement.style.setProperty('--eventhub-top-color', color);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [currentScreen]);

  const openEvent = (event = upcomingEvents[0], backScreen) => {
    setEventDetails({ event, backScreen });
    setCurrentScreen('eventDetails');
  };

  const openProfile = (backScreen) => {
    setProfileBackScreen(backScreen);
    setCurrentScreen('profile');
  };

  const signOut = () => {
    setProfileEmail('');
    setBookmarkedIds(demoBookmarkIds);
    setReadMessageIds([]);
    setCurrentScreen('signin');
  };

  const selectMenuItem = (item) => {
    if (item === 'signout') {
      signOut();
    } else if (item === 'profile') {
      openProfile('menuWhite');
    } else {
      openMenuPage(item, 'menuWhite');
    }
  };

  const openMenuPage = (page, backScreen) => {
    setMenuPage(page);
    setMenuPageBackScreen(backScreen);
    setCurrentScreen('menuPage');
  };

  const toggleBookmark = (eventId) => {
    setBookmarkedIds((current) => current.includes(eventId)
      ? current.filter((id) => id !== eventId)
      : [...current, eventId]);
  };

  return (
    <View style={styles.container}>
      {/* 1. Màn hình Splash */}
      {currentScreen === 'splash' && (
        <SplashScreen onFinish={() => setCurrentScreen('onboarding1')} />
      )}

      {/* 2. Màn hình Onboarding 1 */}
      {currentScreen === 'onboarding1' && (
        <Onboarding1Screen
          onNext={() => setCurrentScreen('onboarding2')}
          onSkip={() => setCurrentScreen('signin')}
        />
      )}

      {/* 3. Màn hình Onboarding 2 */}
      {currentScreen === 'onboarding2' && (
        <Onboarding2Screen
          onNext={() => setCurrentScreen('onboarding3')}
          onSkip={() => setCurrentScreen('signin')}
        />
      )}

      {/* 4. Màn hình Onboarding 3 */}
      {currentScreen === 'onboarding3' && (
        <Onboarding3Screen
          onNext={() => setCurrentScreen('signin')}
          onSkip={() => setCurrentScreen('signin')}
        />
      )}

      {/* 5. Màn hình Sign In */}
      {currentScreen === 'signin' && (
        <SignInScreen
          registeredUser={registeredUser}
          onBack={() => setCurrentScreen('onboarding3')}
          onSignUp={() => setCurrentScreen('signup')}
          onLoginSuccess={(email) => {
            setProfileEmail(email);
            setCurrentScreen('verification');
          }}
          onForgotPassword={() => setCurrentScreen('resetPassword')}
        />
      )}

      {/* 6. Màn hình Sign Up */}
      {currentScreen === 'signup' && (
        <SignUpScreen
          onBack={() => setCurrentScreen('signin')}
          onSignIn={() => setCurrentScreen('signin')}
          onSignUpSuccess={(userData) => {
            setRegisteredUser(userData);
            alert('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
            setCurrentScreen('signin');
          }}
        />
      )}

      {/* 7. Màn hình Verification */}
      {currentScreen === 'verification' && (
        <VerificationScreen
          phoneNumber="+1 2620 0323 7631"
          onBack={() => setCurrentScreen('signin')}
          onSuccess={(code) => {
            alert(`Xác thực thành công với mã: ${code}`);
            setCurrentScreen('home');
          }}
        />
      )}

      {/* 8. Màn hình Reset Password */}
      {currentScreen === 'resetPassword' && (
        <ResetPasswordScreen
          onBack={() => setCurrentScreen('signin')}
          onSendSuccess={(email) => {
            setProfileEmail(email);
            alert(`Mã xác nhận đặt lại mật khẩu đã được gửi tới ${email}!`);
            setCurrentScreen('verification');
          }}
        />
      )}

      {/* 9. Màn hình Home (Trang chủ) */}
      {currentScreen === 'home' && (
        <HomeScreen
          onOpenMenu={() => setCurrentScreen('menuWhite')}
          onOpenSettings={() => openMenuPage('settings', 'home')}
          onEventPress={(event) => openEvent(event, 'home')}
          onEventsPress={() => setCurrentScreen('events')}
          onProfilePress={() => openProfile('home')}
          onMapPress={() => setCurrentScreen('mapView')}
          onAddLocationPin={() => {
            setPinLocationOnMapOpen(true);
            setCurrentScreen('mapView');
          }}
        />
      )}

      {/* 10. Màn hình Menu White (Khi bấm dấu 3 gạch ở trang Home) */}
      {currentScreen === 'menuWhite' && (
        <MenuWhiteScreen
          onClose={() => setCurrentScreen('home')}
          onSelect={selectMenuItem}
          displayName={profileName || profileEmail}
          unreadCount={demoMessages.length - readMessageIds.length}
        />
      )}

      {/* 11. Màn hình Event Details (Chi tiết sự kiện) */}
      {currentScreen === 'eventDetails' && eventDetails && (
        <EventDetailsScreen
          event={eventDetails.event}
          onBack={() => setCurrentScreen(eventDetails.backScreen)}
          isBookmarked={bookmarkedIds.includes(eventDetails.event.id)}
          onToggleBookmark={() => toggleBookmark(eventDetails.event.id)}
        />
      )}

      {/* 12. Màn hình Map View (Bản đồ sự kiện) */}
      {currentScreen === 'mapView' && (
        <MapViewScreen
          onBack={() => setCurrentScreen('home')}
          onEventPress={(event) => openEvent(event, 'mapView')}
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={toggleBookmark}
          pinLocationOnOpen={pinLocationOnMapOpen}
          onPinLocationHandled={() => setPinLocationOnMapOpen(false)}
        />
      )}

      {currentScreen === 'events' && (
        <EventsScreen
          onBack={() => setCurrentScreen('home')}
          onEventPress={(event) => openEvent(event, 'events')}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileScreen
          email={profileEmail}
          fullName={profileName}
          onBack={() => setCurrentScreen(profileBackScreen)}
          onSignOut={signOut}
        />
      )}

      {currentScreen === 'menuPage' && (menuPage === 'calendar' || menuPage === 'bookmark') && (
        <EventsScreen
          title={menuPage === 'calendar' ? 'Calendar' : 'Bookmark'}
          heading={menuPage === 'calendar' ? 'Event schedule' : 'Saved events'}
          events={menuPage === 'calendar' ? upcomingEvents : upcomingEvents.filter((event) => bookmarkedIds.includes(event.id))}
          onBack={() => setCurrentScreen(menuPageBackScreen)}
          onEventPress={(event) => openEvent(event, 'menuPage')}
        />
      )}

      {currentScreen === 'menuPage' && menuPage === 'messages' && (
        <MessagesScreen
          readIds={readMessageIds}
          onRead={(id) => setReadMessageIds((current) => current.includes(id) ? current : [...current, id])}
          onBack={() => setCurrentScreen(menuPageBackScreen)}
        />
      )}

      {currentScreen === 'menuPage' && !['calendar', 'bookmark', 'messages'].includes(menuPage) && (
        <MenuInfoScreen
          page={menuPage}
          onBack={() => setCurrentScreen(menuPageBackScreen)}
          onProfilePress={() => openProfile('menuPage')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
