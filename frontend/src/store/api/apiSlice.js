import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { setCredentials, logout } from '../slices/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const refreshToken = api.getState().auth.refreshToken;
    
    if (refreshToken) {
      // Try to get a new token
      const refreshResult = await baseQuery({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken }
      }, api, extraOptions);

      if (refreshResult.data) {
        // Store the new token
        api.dispatch(setCredentials({ 
          accessToken: refreshResult.data.data.accessToken,
          refreshToken: refreshResult.data.data.refreshToken
        }));
        
        // Retry the initial query
        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Clinic', 'Appointment', 'Patient', 'Prescription'],
  endpoints: (builder) => ({
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST'
      })
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials
      })
    }),
    getDoctors: builder.query({
      query: () => '/users/doctors',
      providesTags: ['User']
    }),
    getStaffList: builder.query({
      query: () => '/users/staff',
      providesTags: ['User']
    }),
    inviteStaff: builder.mutation({
      query: (data) => ({
        url: '/users/invite',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['User']
    }),
    searchPatients: builder.query({
      query: (search) => `/patients${search ? `?query=${search}` : ''}`,
      providesTags: ['Patient']
    }),
    registerPatient: builder.mutation({
      query: (data) => ({
        url: '/patients',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Patient']
    }),
    getPatientHistory: builder.query({
      query: (id) => `/patients/${id}/history`,
      providesTags: ['Patient', 'Appointment', 'Prescription']
    }),
    getQueue: builder.query({
      query: ({ doctorId, date }) => `/appointments/queue?doctorId=${doctorId}&date=${date}`,
      providesTags: ['Appointment']
    }),
    bookAppointment: builder.mutation({
      query: (data) => ({
        url: '/appointments',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Appointment']
    }),
    updateAppointmentStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/appointments/${id}/status`,
        method: 'PATCH',
        body: { status }
      }),
      invalidatesTags: ['Appointment']
    }),
    getAIAssist: builder.mutation({
      query: (data) => ({
        url: '/prescriptions/ai-assist',
        method: 'POST',
        body: data
      })
    }),
    createPrescription: builder.mutation({
      query: (data) => ({
        url: '/prescriptions',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Prescription', 'Appointment']
    }),
  }),
});

export const {
  useGetDoctorsQuery,
  useGetStaffListQuery,
  useInviteStaffMutation,
  useSearchPatientsQuery,
  useRegisterPatientMutation,
  useGetPatientHistoryQuery,
  useGetQueueQuery,
  useBookAppointmentMutation,
  useUpdateAppointmentStatusMutation,
  useGetAIAssistMutation,
  useCreatePrescriptionMutation,
  useLoginMutation,
  useLogoutMutation
} = apiSlice;
