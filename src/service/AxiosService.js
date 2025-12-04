import axios from 'axios';
import _ from 'lodash';

import Config from '../helpers/Config';
import Utils from '../helpers/Utils';
import { setLogout } from '../redux/Slice/UserSlice';
import { store } from '../redux/Store/configureStores';

const { dispatch, getState } = store;

// defaults
axios.defaults.baseURL = Config.api_url;

// request interceptor
axios.interceptors.request.use(
  async (config) => {
    const { UserReducer } = getState();

    const sessionToken = UserReducer.authDetails.sessionToken;
    if (sessionToken) {
      config.headers['Authorization'] = 'Bearer ' + sessionToken;
    }
    // headers
    config.headers['Accept'] = 'application/json';
    config.headers['Accept-Encoding'] = 'gzip';
    config.headers['Content-Type'] = 'application/json';

    return config;
  },
  (error) => {
    // any error
    return Promise.reject(error);
  }
);

// response interceptor
axios.interceptors.response.use(
  async (response) => {
    return response.data;
  },
  async (errors) => {
    const originalRequest = errors.config;
    if (errors?.response) {
      //console.log("Axios error", JSON.stringify(error?.response));
      const defaultErrorMessage = 'Oops something went wrong! Please try again later.';
      const { status, data } = errors.response;

      if (
        status === axios.HttpStatusCode.UnprocessableEntity ||
        status === axios.HttpStatusCode.BadRequest ||
        status === axios.HttpStatusCode.NotFound
      ) {
        const { errors } = data;
        return {
          data: null,
          error: formatValidationError(errors),
          errorData: data?.data ? data.data : null
        };
      } else if (status === axios.HttpStatusCode.InternalServerError) {
        console.log(defaultErrorMessage);
        Utils.showToastMessageError(errors.message || defaultErrorMessage);
        return null;
      } else if (errors && status === axios.HttpStatusCode.Unauthorized && !originalRequest._retry) {
        originalRequest._retry = true;
        const isTokenUpdated = await refreshTokens();

        if (isTokenUpdated) {
          return await axios(originalRequest);
        } else {
          dispatch(setLogout());
          return { data: null };
        }
      } else {
        const { errors } = data;
        Utils.showToastMessageError(_.first(errors)?.msg || defaultErrorMessage);
        console.log(_.first(errors)?.msg || defaultErrorMessage);
      }
      return { data: null };
    }
    return { data: null };
  }
);

async function refreshTokens() {
  const { UserReducer } = getState();
  const { sessionToken, refreshToken } = UserReducer.authDetails;

  if (_.isNull(sessionToken) || _.isNull(refreshToken)) {
    return false;
  }

  return false;
}

const formatValidationError = (errors) => {
  const validationErrors = {};
  errors.map((err) => {
    if (err.param === null) {
      Utils.showToastMessage(err.msg);
    } else {
      validationErrors[err.param] = err.msg;
    }
  });

  return validationErrors;
};
