#!/usr/bin/env python3
"""The buyer's pages: what you get, terms, delivery, returns, privacy, cookies, 404. usage: pages.py OUT site|proto"""
import sys,os
OUT,MODE=sys.argv[1:3]; SITE=MODE=='site'
from build import POLL_API
POLL=bool(POLL_API) or not SITE # the poll is described on the site only when it is there
DATE='December 23, 2026'
MAIL='<a href="mailto:whytfnotinc@gmail.com">whytfnotinc@gmail.com</a>'
CO='WHYTFNOT LLC, 525 Randall Ave Ste 100, Cheyenne, WY 82001, USA'
FONT='<link rel="stylesheet" href="/fonts/fonts.css">' if SITE else '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Hanken+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">'
R='/' if SITE else ''
HOME='/' if SITE else 'index.html'
CSS='''*{box-sizing:border-box}body{margin:0;background:#fff;color:#0a0a0a;font:400 17px/1.6 "Hanken Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.w{width:min(1176px,100% - 2*clamp(16px,3.9vw,56px));margin:0 auto;padding:clamp(20px,3vw,32px) 0 80px}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:clamp(36px,6vw,72px)}
.logo{font:500 14px/1 Jost,sans-serif;letter-spacing:.2em;text-transform:uppercase;text-decoration:none;color:inherit}
.back,.ft a{font:400 12px/1.4 "JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:inherit}
h1{font-weight:400;font-size:clamp(30px,4.4vw,54px);line-height:1.06;letter-spacing:-.02em;margin:0 0 14px;text-wrap:balance}
h2{font-weight:400;font-size:clamp(22px,2.4vw,30px);line-height:1.2;letter-spacing:-.01em;margin:clamp(40px,5vw,64px) 0 14px}
.t h2{font-size:21px;margin:36px 0 8px}h3{font-weight:500;font-size:19px;margin:0 0 6px}
p,li{margin:0 0 10px}ul{padding-left:20px;margin:0 0 10px}a{color:inherit;text-underline-offset:3px}
.d{color:#6b6b6b;margin:0 0 28px}.lead{max-width:62ch;font-size:clamp(18px,1.5vw,21px);margin:0 0 clamp(28px,4vw,44px)}
.t{max-width:760px;margin:0 auto}
.two,.four{display:grid;gap:clamp(24px,3vw,40px)}
.two{grid-template-columns:repeat(2,1fr)}.four{grid-template-columns:repeat(4,1fr)}
.two img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;background:#f2f2f2;margin-bottom:18px}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:clamp(22px,2.2vw,28px);margin-bottom:8px}.hd h3{font-size:inherit;font-weight:400;margin:0}
dl{margin:0}dl div{display:flex;justify-content:space-between;gap:20px;padding:11px 0;border-top:1px solid #e6e6e6}dt{color:#6b6b6b}dd{margin:0;text-align:right}
.box{border:1px solid #d9d9d9;padding:clamp(16px,2vw,24px);margin-top:clamp(28px,4vw,44px);font-size:16px}.box p:last-child{margin:0}
details{border-top:1px solid #e6e6e6}details:last-of-type{border-bottom:1px solid #e6e6e6}summary{cursor:pointer;padding:15px 0;font-size:18px}details p{max-width:70ch;padding-bottom:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 34px;border:0;border-radius:999px;background:#0a0a0a;color:#fff!important;font:400 12px/1 "JetBrains Mono",monospace;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;cursor:pointer}
.btn:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid #0a0a0a;outline-offset:3px}
.go{margin-top:clamp(28px,4vw,44px)}
.ft{display:flex;flex-wrap:wrap;gap:12px 28px;border-top:1px solid #e6e6e6;margin-top:clamp(48px,7vw,88px);padding-top:22px}.ft a{text-decoration:none;padding:4px 0}.ft a:hover{text-decoration:underline}.co{color:#6b6b6b;font-size:14px;margin-top:14px}
@media(max-width:860px){.four{grid-template-columns:1fr 1fr}}@media(max-width:620px){.two,.four{grid-template-columns:1fr}.go .btn{width:100%}}'''
LINKS=[('what-you-get','What you get'),('terms','Terms'),('shipping','Delivery'),('returns','Returns'),('privacy','Privacy'),('cookies','Cookies')]
def page(name,title,desc,body,wide=False,robots=''):
    url='https://time.whytfnot.studio/'+name+'.html'
    head=('<link rel="canonical" href="%s"><link rel="icon" href="/tk-icon.ico" sizes="any"><meta property="og:title" content="%s · Time Keeper"><meta property="og:description" content="%s"><meta property="og:image" content="https://time.whytfnot.studio/img/og.jpg"><meta property="og:url" content="%s">'%(url,title,desc,url) if SITE else '')
    ft=''.join('<a href="%s%s.html"%s>%s</a>'%(R,n,' aria-current="page"' if n==name else '',t) for n,t in LINKS)
    P1='<p>In the poll we keep the answers you marked, the time and a random number of your browser. The number is made when you vote. It is not connected with your name, your email or your order, and other visitors see only the totals.</p>'; P2=' and a random number of the poll. The number goes to us together with your vote, the rest stays on your device'
    body=body.replace('@@R@@',R).replace('@@P1@@',P1 if POLL else '').replace('@@P2@@',P2 if POLL else '. They stay on your device')
    h='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%s · Time Keeper</title><meta name="description" content="%s">%s%s%s
<style>%s</style></head><body><div class="w"><div class="top"><a class="logo" href="%s">Time Keeper</a><a class="back" href="%s">← Back to the site</a></div>
%s
<nav class="ft" aria-label="Rules">%s</nav><p class="co">%s</p></div>%s</body></html>
'''%(title,desc,robots,head,FONT,CSS,HOME,HOME,body if wide else '<main class="t">'+body+'</main>',ft,CO,'<script src="/js/stats.js" defer></script>' if SITE else '')
    open(os.path.join(OUT,name+'.html'),'w',encoding='utf-8').write(h)
FCC='''<p>Time Keeper has Wi‑Fi, so in the USA it is subject to the rules of the Federal Communications Commission (FCC). Delivery to the end user is conditional upon successful completion of the applicable equipment authorization process. FCC rules do not address consumer protection, contracts or other federal or state law. If the authorization is not completed, we cancel your order and return all your money within 7 working days.</p>'''
page('what-you-get','What you get','Size, weight and what a Time Keeper does. How to order the keychain and the painting, and what happens after that.','''<main><h1>What you get</h1>
<p class="lead">Two objects can be ordered now: a keychain and a painting. Both show your seconds in red digits</p>
<div class="two">
<section><img src="%simg/w/keychain-main.webp" alt="Time Keeper keychain" width="900" height="675"><div class="hd"><h3>Keychain</h3><span>$96</span></div>
<dl><div><dt>Size</dt><dd>40 × 40 mm</dd></div><div><dt>Weight</dt><dd>20 g</dd></div><div><dt>Body</dt><dd>Brushed metal</dd></div><div><dt>Screen</dt><dd>9 red digits, enough for 31 years</dd></div><div><dt>Connection</dt><dd>Wi‑Fi</dd></div><div><dt>One charge</dt><dd>About a month</dd></div><div><dt>Water</dt><dd>Keep it away from water</dd></div><div><dt>Subscription</dt><dd>$12 a year</dd></div></dl></section>
<section><img src="%simg/w/painting-wall.webp" alt="Time Keeper painting on a wall" width="900" height="675"><div class="hd"><h3>Painting</h3><span>$477</span></div>
<dl><div><dt>Body</dt><dd>Metal</dd></div><div><dt>Place</dt><dd>On the wall</dd></div><div><dt>Screen</dt><dd>10 red digits, enough for 316 years</dd></div><div><dt>Size and weight</dt><dd>We write them to you before you pay</dd></div><div><dt>Subscription</dt><dd>$12 a year</dd></div></dl></section>
</div>
<h2>What it does</h2>
<div class="four">
<section><h3>Keeps your start</h3><p>When you start it, that moment is written to the blockchain. Nobody can change or delete it, and neither can we. You can look at the record at any time</p></section>
<section><h3>Counts from your day</h3><p>From now, from any day in the past, for example your birthday, or backwards from 80 years</p></section>
<section><h3>Loses no second</h3><p>If the battery runs out, the count still goes on. Charge it, connect it, and the right number is back</p></section>
<section><h3>Goes on in a new one</h3><p>If yours is lost or broken, a new Time Keeper continues the same seconds. The key to them is 12 secret words that only you have. Write them on paper</p></section>
</div>
<h2>How to order</h2>
<div class="four">
<section><h3>1. Send a request</h3><p>Choose an object and leave your email. You pay nothing at this step</p></section>
<section><h3>2. Get our answer</h3><p>We write to you with the full price, the delivery cost and the delivery date for your country</p></section>
<section><h3>3. Pay</h3><p>If everything is fine for you, you pay by a secure link. If not, you do nothing</p></section>
<section><h3>4. Start your time</h3><p>Your Time Keeper comes to you. You turn it on and start the count</p></section>
</div>
<div class="go"><a class="btn" href="%s#device">Order</a></div>
<h2>Questions</h2>
<details><summary>Do I pay now?</summary><p>No. You send a request. It is free, and you can change your mind</p></details>
<details><summary>Is the count on this site already mine?</summary><p>It is an example. It runs from the moment you first opened the site. Your own start is the second when you start your Time Keeper. That second is written to the blockchain</p></details>
<details><summary>Can the count start in the past?</summary><p>Yes. Choose any date, for example your birthday, and the number will include every second since then. If that day was more than 31 years ago, choose the painting: the number is too long for the keychain</p></details>
<details><summary>When will I get it?</summary><p>The first batch is already being made. We finish it, test it and only then send it, so it can still take months. We write the date to you before you pay</p></details>
<details><summary>What if you are late?</summary><p>We write to you before the promised date, and name the new one. If you do not want to wait, we return all your money. <a href="@@R@@shipping.html">How it works</a></p></details>
<details><summary>What do the first buyers get?</summary><p>They become friends of WHYTFNOT. If you want, you are the first to know about everything we make, and you can take part in it</p></details>
<details><summary>What is the subscription for?</summary><p>It is $12 a year. This small sum goes to infrastructure support and development. You do not pay it in the request. <a href="@@R@@terms.html">The rules</a></p></details>
<details><summary>Can I return it?</summary><p>Yes, within 14 days after you get it, without a reason. <a href="%sreturns.html">How returns work</a></p></details>
<details><summary>What if it breaks?</summary><p>We repair it, replace it or return your money. The guarantee is 1 year, and longer where the law gives you more. <a href="%sreturns.html">More about the guarantee</a></p></details>
<details><summary>Can I order the watch or the pendant?</summary><p>Not yet. They are still in development</p></details>
<div class="box"><h3>For buyers in the USA</h3>%s</div></main>'''%(R,R,HOME,R,R,FCC),True)
page('terms','Terms of sale','The rules for ordering and buying a Time Keeper from WHYTFNOT LLC.','''<h1>Terms of sale</h1><p class="d">Effective %s</p>
<h2>1. Who we are</h2><p>Time Keeper is made and sold by WHYTFNOT LLC, a Wyoming limited liability company (WHY TF NOT startup-studio). Address: 525 Randall Ave Ste 100, Cheyenne, WY 82001, USA. Email: %s. In these terms “we” means this company and “you” means the buyer.</p>
<h2>2. What we sell</h2><p>Art objects that count seconds: a keychain and a painting. The size, the weight and what they do are on the page <a href="%swhat-you-get.html">What you get</a>. The watch and the pendant are in development and are not on sale. Photos can differ a little from the real object.</p>
<h2>3. How an order works</h2><ul><li>You send a request on the site. It is free and it does not oblige you to buy.</li><li>We write to you with the full price, the delivery cost, the delivery date and a payment link.</li><li>The contract between us starts when you pay. Before that you can stop at any time, and so can we, for example if we cannot deliver to your country.</li><li>You must be 18 or older, or have the permission of a parent or guardian.</li></ul>
<h2>4. Price and payment</h2><p>Prices are in US dollars. The price on the site does not include delivery, import duties and taxes. You see the full sum before you pay. Payment goes through a payment company, for example Stripe. We do not see and do not keep your card number.</p><p>Time Keeper also has a subscription: $12 a year. This small sum goes to infrastructure support and development. It is not a part of the price and you do not pay it in the request. Before you pay for the order we write to you what the subscription includes and when the first payment is. We take it only after your clear “yes”. We remind you before every yearly payment, and you can cancel it at any time by one letter to us. The record of your start stays on the blockchain with the subscription and without it.</p>
<h2>5. Delivery</h2><p>Your order is a pre-order: the first batch is already being made, and we send your Time Keeper when it is ready. We name the date before the payment. If we are late, you choose to wait or to get all your money back. If we cannot finish the batch, we return all your money within 7 working days. The rules are on the page <a href="%sshipping.html">Delivery</a>.</p>
<h2>6. Returns and guarantee</h2><p>See <a href="%sreturns.html">Returns and guarantee</a>.</p>
<h2>7. The record of your moment</h2><ul><li>When you start your Time Keeper, the time of the start is written to a public blockchain together with a number of your device and a number made from your 12 secret words. Your name and email are not written there.</li><li>This record is permanent. Nobody can change it or delete it, including you and us, also after a return.</li><li>If you choose a day to count from, it is written in an encrypted form. Only your 12 words open it.</li><li>The 12 words are the only key to your moment. We never ask for them. If you lose them, we can restore your access after we check that the moment is yours. This is a paid service with a waiting time of 30 days. You see the price before you order it.</li><li>The blockchain is a public network. We do not run it and we are not responsible for its work.</li></ul>
<h2>8. An art object, not an investment</h2><p>Time Keeper is made to be used and to be passed on. We do not promise that its price will grow or that you will be able to sell it. Please do not buy it to earn money. You do not get shares, tokens or a part of our income.</p>
<h2>9. Buyers in the USA: radio rules</h2>%s
<h2>10. Safe use</h2><p>Keep the device away from water, fire and strong heat. Do not open it. It has a battery and small parts, so keep it away from small children.</p><p>Electronics do not last forever. The battery, the screen and other parts can wear out, and we do not promise that a device will work for all time. The record of your start does not depend on the device, and a new Time Keeper can continue the same count.</p>
<h2>11. Our responsibility</h2><p>We answer for what we sell as the law requires. As far as the law allows, we do not pay for indirect losses, and the most we pay for one order is the sum you paid for it. These limits do not apply where the law does not allow them, for example for harm to health.</p>
<h2>12. Law</h2><p>These terms follow the laws of the State of Wyoming, USA. If you buy as a consumer, you also keep all the rights that the law of your country or state gives you, and you can go to a court where you live.</p>
<h2>13. Changes</h2><p>We can change these terms. Your order follows the terms that were here on the day you paid.</p>
<h2>14. Questions</h2><p>Write to %s.</p>'''%(DATE,MAIL,R,R,R,FCC,MAIL))
page('shipping','Delivery','How and when we deliver a Time Keeper, what it costs and what happens if it is late.','''<h1>Delivery</h1><p class="d">Effective %s</p>
<h2>1. Where</h2><p>Tell us your country in the request. We check if we can deliver there and write to you before you pay. If we cannot, we take no money.</p>
<h2>2. How much</h2><p>The cost depends on the country and on the object. You see it before you pay.</p>
<h2>3. When</h2><p>The first batch is already being made. We finish it, test it and only then send it, so it can still take months. We write the delivery date to you before you pay, and we take no money without a date.</p>
<h2>4. If we are late</h2><p>We are a small team and this is our first batch. Something can go not as planned: parts, tests, certification, the factory or customs. Then we do this:</p><ul><li>We write to you as soon as we know, before the promised date. We say what happened and name the new date.</li><li>You choose: wait, or cancel and get all your money back.</li><li>If the new date is up to 30 days later and you do not answer, we understand that you agree to wait. You can still cancel at any time before we send your order.</li><li>If the new date is more than 30 days later, or if we are late again, we ask for your clear “yes”. Without it we cancel the order and return all your money.</li><li>We return the money within 7 working days.</li></ul>
<p>We ask you to support us and wait a little if you can. People who buy from the first batch become friends of WHYTFNOT: if they want, they are the first to know about everything we make, and they can take part in it.</p>
<h2>5. Customs and taxes</h2><p>Your country can ask for import duty or tax. The buyer pays it, unless we wrote to you that it is already in the price.</p>
<h2>6. Lost or damaged on the way</h2><p>Until the parcel is in your hands, it is our responsibility. If it is lost or comes damaged, write to %s and add a photo. We send a new one or return your money.</p>
<h2>7. Buyers in the USA</h2>%s'''%(DATE,MAIL,FCC))
page('returns','Returns and guarantee','14 days to return a Time Keeper without a reason, and a guarantee if something is wrong with it.','''<h1>Returns and guarantee</h1><p class="d">Effective %s</p>
<h2>1. You changed your mind</h2><ul><li>You have 14 days after you get your Time Keeper to return it. You do not need a reason.</li><li>Write to %s within these 14 days. We answer with the return address.</li><li>Send it back within 14 days after your letter. You pay for the return delivery.</li><li>You can turn it on and look at it. If it comes back damaged or worn, we can return a smaller sum.</li><li>We return the price and the cost of standard delivery to you within 14 days after your letter. We can wait until the object is back or until you show that you sent it.</li><li>We return the money the same way you paid.</li></ul>
<p>An object made to your personal order, for example with an engraving, can be returned only if something is wrong with it.</p>
<h2>2. Something is wrong with it</h2><ul><li>Our guarantee is 1 year from the day you get your Time Keeper.</li><li>If it stops working or is not what we described, we repair it or replace it. If we cannot do that, we return your money. We pay for the delivery both ways.</li><li>The guarantee does not cover water, falls, opening the device and normal wear of the battery.</li></ul>
<p>In the European Union you have a legal guarantee of at least 2 years. Our guarantee does not replace or limit it, or any other rights that the law of your country gives you.</p>
<h2>3. Your seconds stay</h2><p>If we replace your Time Keeper, the new one continues the same count. The record of your start stays on the blockchain also after a return: it cannot be deleted.</p>
<h2>4. A letter you can use</h2><p>You can write in your own words or use this text:</p><div class="box" style="margin-top:0"><p>To WHYTFNOT LLC, whytfnotinc@gmail.com. I cancel my order of: (object). Ordered on / received on: (date). My name: (name). My address: (address). Date: (date).</p></div>'''%(DATE,MAIL))
page('privacy','Privacy policy','What data the Time Keeper site collects, why, where it is kept and how to delete it.','''<h1>Privacy policy</h1><p class="d">Effective %s</p>
<h2>1. Who we are</h2><p>This site is run by %s. For any question about your data write to %s.</p>
<h2>2. What we collect</h2><ul><li>Your email address.</li><li>In an order: your name, the objects and their number, and, if you write them, your country, your WhatsApp or Telegram and a comment.</li><li>The time when your count started on this site and the language of the page.</li><li>After you agree to buy: your delivery address and what is needed for the delivery.</li></ul><p>The day you choose to count from stays in your browser. This site does not send it to us.</p><p>The photos, videos and notes of your life line also stay only in your browser. This site does not send them to us. If you clear the browser, they are lost, and your email cannot bring them back. Your email is kept in your browser too, so that you do not type it again.</p><p>The page of owners is public. We put a person there only if this person asks for it, with the name, the photo and the words that they choose, and we take it down when they ask.</p>@@P1@@
<h2>3. Why</h2><ul><li>To answer your request, to agree on the price and the delivery, to take the payment and to send your order.</li><li>To keep records of sales, as the law requires.</li></ul><p>We send news and offers only if you asked for them.</p>
<h2>4. On what basis</h2><p>We need the data to do what you asked for before a purchase and to fulfil the contract, the law requires us to keep records of sales, and for statistics and advertising we ask for your consent.</p>
<h2>5. Who helps us</h2><ul><li>Google (Google Sheets and Gmail): keeps the requests and our letters.</li><li>GitHub: hosts this site and sees technical data, for example your IP address.</li><li>A payment company, for example Stripe: takes the payment. We do not get your card number.</li><li>Delivery companies: get your name, address and phone.</li></ul><p>These companies work in the USA and in other countries, so your data can be processed there. We do not sell your data.</p>
<h2>6. Statistics and advertising</h2><p>We can use Google Analytics and Meta Pixel to see how the site works and to show our ads. They start only if you press “Yes” in the question on the site. If your browser sends the signal Global Privacy Control, they stay off. More: <a href="%scookies.html">Cookies</a>.</p>
<h2>7. The blockchain</h2><p>When you start your Time Keeper, the time of the start, a number of the device and a number made from your 12 secret words are written to a public blockchain. The day you count from is written encrypted. There is no name and no email there. This record is permanent: it cannot be deleted. If this is not right for you, do not start the device.</p>
<h2>8. How long we keep it</h2><p>Requests that did not become an order: up to 1 year. Orders: as long as tax and accounting law requires. After that we delete the data.</p>
<h2>9. Your rights</h2><p>You can ask what data we have about you, get a copy, correct it, delete it, or take back your consent. Write to %s. We answer within 30 days. If you live in the European Union or the United Kingdom, you can also complain to your data protection authority. We treat you the same way if you use your rights.</p>
<h2>10. Children</h2><p>The site is not for children under 16. If a child sent us data, write to us and we delete it.</p>
<h2>11. Changes</h2><p>We post changes on this page and change the date at the top.</p>'''%(DATE,CO,MAIL,R,MAIL))
page('cookies','Cookies','What the Time Keeper site keeps in your browser and how to change your choice.','''<h1>Cookies</h1><p class="d">Effective %s</p>
<h2>1. What the site needs to work</h2><p>The site keeps a few notes in your browser: your cart, your email so that you do not type it again, the time when your count started, your life line, the language, your answer about statistics@@P2@@. You can delete them in the settings of your browser.</p>
<h2>2. Statistics and advertising</h2><p>With your consent we can use Google Analytics (cookies that start with _ga, up to 2 years) and Meta Pixel (the cookie _fbp, up to 90 days). Without your “Yes” they do not load. The site works the same if you say “No”.</p>
<h2>3. Your choice</h2><p id="ckNow">You can change your answer here at any time.</p><p><button class="btn" type="button" id="ckBtn">Ask me again</button></p>
<script>document.getElementById('ckBtn').onclick=function(){try{localStorage.removeItem('tk_stat')}catch(e){}if(window.tkAsk&&tkAsk())return;document.getElementById('ckNow').textContent='Statistics and advertising are off on this site now, so there is nothing to choose.'}</script>'''%DATE)
if SITE: page('404','Page not found','This page does not exist.','''<h1>There is no such page</h1><p>The address is wrong or the page has moved.</p><p class="go"><a class="btn" href="/">To the main page</a></p>''',robots='<meta name="robots" content="noindex">')
if SITE: page('paid','Thank you','What happens after the payment.','''<h1>Thank you</h1><p>The payment company sends you a receipt by email. When we see the payment, we write to you with the delivery date.</p><p>No letter in 2 days? Write to %s.</p><p class="go"><a class="btn" href="/">To the main page</a></p>'''%MAIL,robots='<meta name="robots" content="noindex">')
print('pages ok',MODE)
