<!-- note -->
# acs
Tags: acs, ma-qa

# ACS
## step 1
https://acs0.ele.intra.qa-toronto.ca/acs/oauth2/authorization/adfs?spa=webapps/join



### reponse: 
- http 302
- location: https://ma-qa.toronto.ca/adfs/oauth2/authorize?response_type=code&client_id=7ba5d2d1-266d-4788-a4bc-ed8427720860&scope=openid&state=7Qxsj_-znlacd4AfCE-84JcamNDQp_d16Q9t9IqTvNA%3D&redirect_uri=https://acs0.ele.intra.qa-toronto.ca/acs/login/oauth2/code/adfs&nonce=5xGhdWirNJOS6WlZnfY33Hcr2CyP1WU5OFU6rxgjPZM
- set cookie: AWSALB, AWSALBCORS
### request
- cookie
- JSESSIONID
- XSRF-TOKEN
- AWSALB
- AWSALBCORS

redirect to https://ma-qa.toronto.ca/adfs/oauth2/authorize/wia?response_type=code&client_id=7ba5d2d1-266d-4788-a4bc-ed8427720860&scope=openid&state=7Qxsj_-znlacd4AfCE-84JcamNDQp_d16Q9t9IqTvNA%3D&redirect_uri=https://acs0.ele.intra.qa-toronto.ca/acs/login/oauth2/code/adfs&nonce=5xGhdWirNJOS6WlZnfY33Hcr2CyP1WU5OFU6rxgjPZM&client-request-id=962a7025-acdf-4a13-f207-0180010000b2

### notes
- https://ma-qa.toronto.ca/adfs/oauth2/authorize is defined in application properties *spring.security.oauth2.client.provider.adfs.authorization-uri*

## step 2 (ACS)
input username/password
### response
- http 302
- location: https://acs0.ele.intra.qa-toronto.ca:443/acs/login/oauth2/code/adfs?code=dcOzTPqJok2sSZisVdxkdg.PlZavlTZ2wgLALdm3PGrxve6Fmg.Koxe9lCuloC56zqsUH9fp6QYDiy4kpcvH_vf_4xFUv2sJIaTSVO3QqO7YJrfNnu2QoLOBpxufCfXvdrhViIcqWq3--3Tqm_IIZMtEKmF2dIgl9jJFuEdHHRsDzpHqzVYwT6aEUpP84C0UE0GdJtQwpq7NdAspkyB7cqNjeT4deX0CGPIyT12WRhsk9KT0Z0_WBaaoOefpP6GTeoy8l2LfjRMQuTnWiGaJmPw8AKzDGvHN-B2RWFRmCZG0qPPOm8p0kQCNWR6TsKlTmReAd_63EUlqUtf0LpE717OYKZktGRO0XbicXaSm3Q-keIB_BJCPGQmyJdC5sFieo9Kw_Qd1A&state=7Qxsj_-znlacd4AfCE-84JcamNDQp_d16Q9t9IqTvNA=
- set cookie: MSISAuth, MSISAuthenticated, MSISLoopDetectionCookie, OAuthSessionInfo

## step 3 (ACS)
### response
- http 302
- location https://acs0.ele.intra.qa-toronto.ca/acs/adfs/authorize?redirect=https://webapps.intra.qa-toronto.ca/webapps/join/
- set cookies:AWSALB,  AWSALBCORS, JSESSIONID, XSRF-TOKEN
  
## step 4 (JOIN)
### response
- http 303
- location: https://webapps.intra.qa-toronto.ca/webapps/join
- set cookie: _a121b3, AWSALB, AWSALBCORS

## general login process
In this example, a user manually logs in using their username and password:

- Auth0's SDK creates a local session and redirects the user to the Auth0 authorization server (/authorize endpoint).

- The authorization server creates a session, then redirects the user to the login and authorization prompt.

- The user authenticates using their username and password.

- The Auth0 authorization server updates the user’s previously-created session to indicate they are logged in.

- Depending on the flow used, the authorization server returns the user to your application, along with either an ID token or an authorization code.

- Your application exchanges the token or authorization code for an access token and completes the flow.

With this flow, two sessions are created:

- The local session (storezero.io), which indicates to the application whether a user is authenticated.

- The authorization server session (storezero.auth0.com), which indicates to the server whether a user is authenticated. The server session can also optionally track details about the authentication.

- For example, the authorization server can track if a user leveraged multi-factor authentication (MFA). This information can then be used to determine whether a user should be prompted to log in or use MFA the next time they arrive at the authorization server.

https://spring.io/guides/tutorials/spring-boot-oauth2/

1. https://acs0.ele.intra.qa-toronto.ca/acs/oauth2/authorization/adfs?spa=webapps/join



2. https://ma-qa.toronto.ca/adfs/oauth2/authorize...
    defined in spring.security.oauth2.client.provider.adfs.authorization-uri

3. https://acs0.ele.intra.qa-toronto.ca:443/acs/login/oauth2/code/adfs?c

    defined in spring.security.oauth2.client.registration.adfs.redirect-uri
    The default redirect URI template is {baseUrl}/login/oauth2/code/{registrationId}

4. https://acs0.ele.intra.qa-toronto.ca/acs/adfs/authorize
    defined in controller

## controllers
- /adfs
    - /authorize
    - /status
    - /refresh 
    - /invalidate

## who issue the idtoken?
acs/adfs/refresh
call https://ma-qa.toronto.ca/adfs/oauth2/token, will return token

<!-- note -->
# test1
Tags: 

## this is title 2
![image](images/1798051989837-1188.jpg)

