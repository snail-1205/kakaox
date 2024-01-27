import {
    AttachmentApiService,
    AuthApiClient,
    MoimApiClient,
    Oauth2Form,
    ServiceApiClient
} from "@snail-1205/kakao-easy";

export class ApiClientX {
    private constructor(private loginForm: Oauth2Form) {
        this.attachment = AttachmentApiService.create(this.loginForm);
        this.auth = AuthApiClient.create(this.loginForm);
        this.service = ServiceApiClient.create(this.loginForm);
        this.moim = MoimApiClient.create(this.loginForm);
    }

    attachment: AttachmentApiService;
    auth: AuthApiClient;
    service: ServiceApiClient;
    moim: MoimApiClient;

    static create(loginForm: Oauth2Form) {
        return new ApiClientX(loginForm);
    }
}
