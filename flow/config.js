// إعدادات Firebase. الـ apiKey مش سر، والحماية في firestore.rules. متحطش هنا أي باسورد أو service account.
// نسخة التجربة على الجهاز بس: http://localhost:8773/?demo
window.FLOW_CONFIG = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('demo') ? null : {
  apiKey: 'AIzaSyD-Tb-VA2qu0e1nrTHpSj0bNgXG4EgM80w',
  authDomain: 'random-flow-69c0c.firebaseapp.com',
  projectId: 'random-flow-69c0c',
  storageBucket: 'random-flow-69c0c.firebasestorage.app',
  messagingSenderId: '692677421885',
  appId: '1:692677421885:web:264e991d51515bef243354'
};
