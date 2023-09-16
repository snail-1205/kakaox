import {
  AttachmentApiService,
  AuthApiClient,
  MoimApiClient,
  Oauth2LoginForm,
  ServiceApiClient,
} from "@snail-1205/android-loco";

export class ApiClientX {
  private constructor(private loginForm: Oauth2LoginForm) {
    this.attachment = AttachmentApiService.create(this.loginForm);
    this.auth = AuthApiClient.create(this.loginForm);
    this.service = ServiceApiClient.create(this.loginForm);
    this.moim = MoimApiClient.create(this.loginForm);
  }

  attachment: AttachmentApiService;
  auth: AuthApiClient;
  service: ServiceApiClient;
  moim: MoimApiClient;

  static create(loginForm: Oauth2LoginForm) {
    return new ApiClientX(loginForm);
  }
}
